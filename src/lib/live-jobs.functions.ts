import { queryOptions } from "@tanstack/react-query";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import {
  LIVE_JOB_CATEGORIES,
  liveJobsUrl,
  parseOpenRoleCount,
  toLiveJob,
  type Job,
  type LiveJobCategory,
  type RawListing,
} from "./talent-data";

export type LiveJobsResult = {
  jobs: Job[];
  /** Total UAE openings the board reports, when it says so */
  totalOpenings: number | null;
  source: string;
  sourceUrl: string;
  fetchedAt: string;
  error?: string;
};

const GATEWAY_URL = "https://connector-gateway.lovable.dev/firecrawl/v2";
const CACHE_MS = 30 * 60 * 1000;
// Per-worker cache so repeat visits don't re-read the job board (and spend credits) every time.
const cache = new Map<string, { at: number; data: LiveJobsResult }>();

const LISTING_SCHEMA = {
  type: "object",
  properties: {
    jobs: {
      type: "array",
      items: {
        type: "object",
        properties: {
          title: { type: "string" },
          company: { type: "string" },
          location: { type: "string" },
          salary: { type: "string", description: "Salary exactly as shown, empty if not shown" },
          posted: { type: "string", description: "Posted time as shown, e.g. '2 hours ago'" },
          url: { type: "string", description: "Absolute link to the job listing" },
          summary: { type: "string" },
        },
        required: ["title", "company"],
      },
    },
  },
};

const categoryIds = LIVE_JOB_CATEGORIES.map((c) => c.id) as [LiveJobCategory, ...LiveJobCategory[]];

/** Reads current UAE job listings from Bayt.com through Firecrawl. */
export const getLiveUaeJobs = createServerFn({ method: "GET" })
  .inputValidator((input: unknown) => z.object({ category: z.enum(categoryIds) }).parse(input))
  .handler(async ({ data }): Promise<LiveJobsResult> => {
    const sourceUrl = liveJobsUrl(data.category);
    const hit = cache.get(sourceUrl);
    if (hit && Date.now() - hit.at < CACHE_MS) return hit.data;

    const empty: LiveJobsResult = {
      jobs: [],
      totalOpenings: null,
      source: "Bayt.com",
      sourceUrl,
      fetchedAt: new Date().toISOString(),
    };

    const lovableKey = process.env["LOVABLE_API_KEY"];
    const firecrawlKey = process.env["FIRECRAWL_API_KEY"];
    if (!lovableKey || !firecrawlKey) {
      console.error("Live jobs: LOVABLE_API_KEY or FIRECRAWL_API_KEY is missing");
      return { ...empty, error: "Live job feed isn't configured." };
    }

    try {
      const res = await fetch(`${GATEWAY_URL}/scrape`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${lovableKey}`,
          "X-Connection-Api-Key": firecrawlKey,
        },
        body: JSON.stringify({
          url: sourceUrl,
          onlyMainContent: true,
          maxAge: CACHE_MS,
          formats: [{ type: "json", prompt: "Extract every job listing on this page.", schema: LISTING_SCHEMA }],
        }),
        signal: AbortSignal.timeout(45000),
      });

      if (!res.ok) {
        console.error(`Live jobs scrape failed [${res.status}]: ${await res.text()}`);
        return { ...empty, error: `Couldn't reach the job board right now (status ${res.status}).` };
      }

      const body = (await res.json()) as {
        data?: { json?: { jobs?: RawListing[] }; metadata?: { description?: string } };
        json?: { jobs?: RawListing[] };
        metadata?: { description?: string };
      };
      const listings = body.data?.json?.jobs ?? body.json?.jobs ?? [];
      const description = body.data?.metadata?.description ?? body.metadata?.description ?? "";

      const result: LiveJobsResult = {
        ...empty,
        jobs: listings.map((l, i) => toLiveJob(l, i)).filter((j): j is Job => j !== null),
        totalOpenings: parseOpenRoleCount(description),
      };
      if (result.jobs.length > 0) cache.set(sourceUrl, { at: Date.now(), data: result });
      return result;
    } catch (error) {
      console.error("Live jobs scrape error", error);
      return { ...empty, error: "The job board took too long to respond." };
    }
  });

export const liveJobsQuery = (category: LiveJobCategory) =>
  queryOptions({
    queryKey: ["live-uae-jobs", category],
    queryFn: () => getLiveUaeJobs({ data: { category } }),
    staleTime: CACHE_MS,
    retry: 1,
  });
