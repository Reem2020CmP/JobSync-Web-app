import { queryOptions } from "@tanstack/react-query";
import { createServerFn } from "@tanstack/react-start";

import {
  LABOUR_SNAPSHOT,
  WORLD_BANK_INDICATORS,
  parseWorldBank,
  type LabourKey,
  type LabourSeries,
} from "./policy-indicators";

export type LabourData = { series: LabourSeries; live: boolean; checkedAt: string };

/** Pulls UAE jobs & education indicators from the World Bank; falls back per indicator to the snapshot. */
export const getUaeLabourData = createServerFn({ method: "GET" }).handler(async (): Promise<LabourData> => {
  const keys = Object.keys(WORLD_BANK_INDICATORS) as LabourKey[];
  let liveCount = 0;

  const results = await Promise.all(
    keys.map(async (key) => {
      const { code } = WORLD_BANK_INDICATORS[key];
      try {
        const res = await fetch(
          `https://api.worldbank.org/v2/country/ARE/indicator/${code}?format=json&per_page=20&mrv=12`,
          { signal: AbortSignal.timeout(8000) },
        );
        if (!res.ok) {
          console.error(`World Bank ${code} failed [${res.status}]: ${await res.text()}`);
          return [key, LABOUR_SNAPSHOT[key]] as const;
        }
        const parsed = parseWorldBank(await res.json());
        if (parsed.length === 0) return [key, LABOUR_SNAPSHOT[key]] as const;
        liveCount++;
        return [key, parsed] as const;
      } catch (error) {
        console.error(`World Bank ${code} error`, error);
        return [key, LABOUR_SNAPSHOT[key]] as const;
      }
    }),
  );

  return {
    series: Object.fromEntries(results) as LabourSeries,
    live: liveCount === keys.length,
    checkedAt: new Date().toISOString(),
  };
});

export const labourDataQuery = () =>
  queryOptions({
    queryKey: ["uae-labour-data"],
    queryFn: () => getUaeLabourData(),
    staleTime: 1000 * 60 * 60 * 6,
  });
