import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Bookmark, Clock, ExternalLink, MapPin, Users } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { liveJobsQuery } from "@/lib/live-jobs.functions";
import {
  JOBS,
  JOBS_NOTE,
  LIVE_JOB_CATEGORIES,
  rankJobs,
  skillName,
  type LiveJobCategory,
} from "@/lib/talent-data";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 12;

type Filter = "all" | "strong" | "flexible";
type Source = "live" | "sample";

const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "All hiring now" },
  { id: "strong", label: "Strong match 60%+" },
  { id: "flexible", label: "Remote & hybrid" },
];

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "rounded-full px-3 py-1.5 text-xs font-semibold transition-colors",
        active ? "bg-foreground text-background" : "bg-card text-muted-foreground shadow-card hover:text-foreground",
      )}
    >
      {children}
    </button>
  );
}

function MatchRing({ score }: { score: number }) {
  return (
    <div
      className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-full"
      style={{
        background: `conic-gradient(var(--primary) ${score * 3.6}deg, var(--secondary) 0deg)`,
      }}
      aria-label={`${score}% match`}
    >
      <div className="flex h-11 w-11 flex-col items-center justify-center rounded-full bg-card">
        <span className="font-display text-[13px] font-semibold leading-none tracking-tight text-foreground">{score}%</span>
        <span className="mt-0.5 text-[9px] font-medium uppercase tracking-wide text-muted-foreground">match</span>
      </div>
    </div>
  );
}

function postedLabel(hours: number) {
  if (hours < 1) return "just now";
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

function SkeletonCard() {
  return <div className="h-48 animate-pulse rounded-2xl border border-border bg-card shadow-card" />;
}

export function JobMatches({ userSkills }: { userSkills: string[] }) {
  const [source, setSource] = useState<Source>("live");
  const [category, setCategory] = useState<LiveJobCategory>("all");
  const [filter, setFilter] = useState<Filter>("all");
  const [saved, setSaved] = useState<Set<string>>(new Set());
  const [showAll, setShowAll] = useState(false);

  const live = useQuery({ ...liveJobsQuery(category), enabled: source === "live" });
  const liveFailed = source === "live" && !live.isPending && (live.isError || (live.data?.jobs.length ?? 0) === 0);
  const usingLive = source === "live" && !liveFailed;

  const jobs = useMemo(() => {
    const pool = usingLive ? (live.data?.jobs ?? []) : JOBS;
    const ranked = rankJobs(userSkills, pool);
    if (filter === "strong") return ranked.filter((j) => j.score >= 60);
    if (filter === "flexible") return ranked.filter((j) => j.mode !== "On-site");
    return ranked;
  }, [userSkills, filter, usingLive, live.data]);

  const toggleSave = (id: string) =>
    setSaved((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const loading = source === "live" && live.isPending;

  return (
    <section id="jobs" className="scroll-mt-24">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-foreground">Job matching</h2>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {usingLive
              ? "Real UAE openings posted now, ranked by how well your skills fit"
              : "Graduate roles at UAE employers, ranked by how well your skills fit"}
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {usingLive && live.data ? (
              <>
                Live from{" "}
                <a href={live.data.sourceUrl} target="_blank" rel="noreferrer" className="underline-offset-2 hover:underline">
                  {live.data.source}
                </a>{" "}
                · checked{" "}
                {new Date(live.data.fetchedAt).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}
              </>
            ) : loading ? (
              "Loading live listings from Bayt.com…"
            ) : (
              JOBS_NOTE
            )}
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <Chip active={source === "live"} onClick={() => setSource("live")}>
            Live listings
          </Chip>
          <Chip active={source === "sample"} onClick={() => setSource("sample")}>
            Sample roles
          </Chip>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {source === "live" &&
            LIVE_JOB_CATEGORIES.map((c) => (
              <Chip key={c.id} active={category === c.id} onClick={() => setCategory(c.id)}>
                {c.label}
              </Chip>
            ))}
        </div>
        <div className="flex flex-wrap gap-1.5">
          {FILTERS.map((f) => (
            <Chip key={f.id} active={filter === f.id} onClick={() => setFilter(f.id)}>
              {f.label}
            </Chip>
          ))}
        </div>
      </div>

      {liveFailed && (
        <div className="mt-3 rounded-xl border border-dashed border-border bg-card px-4 py-3 text-sm text-muted-foreground">
          {live.data?.error ?? "Live listings aren't available right now."} Showing sample roles instead.
        </div>
      )}

      <div className="mt-4 grid gap-3 md:grid-cols-2">
        {loading && Array.from({ length: 4 }, (_, i) => <SkeletonCard key={i} />)}
        {!loading && jobs.length === 0 && (
          <div className="col-span-full rounded-2xl border border-dashed border-border bg-card p-8 text-center text-sm text-muted-foreground">
            No roles fit this filter yet. Add a skill above or try a workshop below.
          </div>
        )}
        {!loading &&
          (showAll ? jobs : jobs.slice(0, PAGE_SIZE)).map((job) => (
            <article
              key={job.id}
              className="fade-up flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 shadow-card transition-shadow hover:shadow-elevated"
            >
              <div className="flex items-start gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-sky font-display text-sm font-semibold text-accent-foreground">
                  {job.initials}
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="truncate text-base font-semibold text-foreground">{job.role}</h3>
                  <p className="truncate text-sm text-muted-foreground">
                    {job.company} · {job.sector}
                  </p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3 w-3" /> {job.location} · {job.mode}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" /> {postedLabel(job.postedHoursAgo)}
                    </span>
                    {job.openings > 0 && (
                      <span className="flex items-center gap-1">
                        <Users className="h-3 w-3" /> {job.openings} {job.openings === 1 ? "opening" : "openings"}
                      </span>
                    )}
                  </div>
                </div>
                <MatchRing score={job.score} />
              </div>

              <div className="flex flex-wrap gap-1.5">
                {job.matched.map((s) => (
                  <Badge key={s} variant="soft">
                    {skillName(s)}
                  </Badge>
                ))}
                {job.missing.map((s) => (
                  <Badge key={s} variant="gap">
                    + {skillName(s)}
                  </Badge>
                ))}
                {job.skills.length === 0 && <Badge variant="gap">No tracked skills listed</Badge>}
                {job.graduateFriendly && <Badge variant="success">Graduate friendly</Badge>}
              </div>

              <div className="mt-auto flex items-center justify-between gap-2 border-t border-border pt-4">
                <span className="font-display text-sm font-semibold text-foreground">
                  {job.salary}
                  {job.salary.includes("AED") && (
                    <span className="font-sans text-xs font-normal text-muted-foreground"> / month</span>
                  )}
                </span>
                <div className="flex gap-2">
                  <Button
                    size="icon"
                    variant="ghost"
                    aria-label={saved.has(job.id) ? "Unsave job" : "Save job"}
                    onClick={() => toggleSave(job.id)}
                  >
                    <Bookmark className={cn(saved.has(job.id) && "fill-primary text-primary")} />
                  </Button>
                  {job.url ? (
                    <Button size="sm" asChild>
                      <a href={job.url} target="_blank" rel="noreferrer">
                        Apply on {job.source} <ExternalLink />
                      </a>
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      onClick={() =>
                        toast.success(`Application started at ${job.company}`, {
                          description: `${job.role} — your profile and matched skills were shared.`,
                        })
                      }
                    >
                      Apply now
                    </Button>
                  )}
                </div>
              </div>
            </article>
          ))}
      </div>
      {!loading && jobs.length > PAGE_SIZE && (
        <div className="mt-4 flex justify-center">
          <Button variant="outline" size="sm" onClick={() => setShowAll((v) => !v)}>
            {showAll ? "Show fewer" : `Show all ${jobs.length} roles`}
          </Button>
        </div>
      )}
    </section>
  );
}
