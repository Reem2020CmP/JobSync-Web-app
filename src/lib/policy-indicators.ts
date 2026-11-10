// Jobs and education indicators from the UAE's National Strategy for Higher Education 2030
// and We the UAE 2031. Economic, money and healthcare targets are deliberately left out.
// Pure data + helpers: the policy page only renders their output.
import { PROGRAMS } from "./insights-data";

/* ------------------------------------------------------------ live context */

/** World Bank indicator codes for the UAE (country code ARE). Free public API, no key. */
export const WORLD_BANK_INDICATORS = {
  tertiaryEnrolment: { code: "SE.TER.ENRR", label: "Tertiary enrolment (gross %)" },
  bachelorsAttainment: { code: "SE.TER.CUAT.BA.ZS", label: "Adults 25+ with a bachelor's or higher (%)" },
  advancedUnemployment: { code: "SL.UEM.ADVN.ZS", label: "Unemployment, people with advanced education (%)" },
  youthUnemployment: { code: "SL.UEM.1524.ZS", label: "Youth unemployment, ages 15–24 (%)" },
  unemployment: { code: "SL.UEM.TOTL.ZS", label: "Unemployment, total (%)" },
  participation: { code: "SL.TLF.CACT.ZS", label: "Labour force participation (%)" },
} as const;

export type LabourKey = keyof typeof WORLD_BANK_INDICATORS;
export type YearValue = { year: number; value: number };
export type LabourSeries = Record<LabourKey, YearValue[]>;

/** Last values pulled from the World Bank on 10 Nov 2026, used if the live call fails. */
export const LABOUR_SNAPSHOT: LabourSeries = {
  tertiaryEnrolment: [
    { year: 2018, value: 53.2 }, { year: 2019, value: 53.9 }, { year: 2020, value: 55 },
    { year: 2021, value: 56.5 }, { year: 2022, value: 60.4 }, { year: 2023, value: 61.3 },
    { year: 2024, value: 63.7 },
  ],
  bachelorsAttainment: [
    { year: 2017, value: 46.6 }, { year: 2018, value: 47.3 }, { year: 2019, value: 46.6 },
    { year: 2021, value: 47.2 }, { year: 2022, value: 51.1 }, { year: 2023, value: 52.7 },
    { year: 2024, value: 52.7 },
  ],
  advancedUnemployment: [
    { year: 2017, value: 3.8 }, { year: 2018, value: 3.3 }, { year: 2021, value: 4.2 },
    { year: 2022, value: 4.1 }, { year: 2023, value: 2.7 },
  ],
  youthUnemployment: [
    { year: 2018, value: 6.7 }, { year: 2019, value: 7.3 }, { year: 2020, value: 13.5 },
    { year: 2021, value: 9.7 }, { year: 2022, value: 10 }, { year: 2023, value: 6.4 },
    { year: 2024, value: 6.4 }, { year: 2025, value: 6.5 },
  ],
  unemployment: [
    { year: 2018, value: 2.2 }, { year: 2019, value: 2.3 }, { year: 2020, value: 4.3 },
    { year: 2021, value: 3.1 }, { year: 2022, value: 2.9 }, { year: 2023, value: 2.2 },
    { year: 2024, value: 2.2 }, { year: 2025, value: 2.2 },
  ],
  participation: [
    { year: 2018, value: 79.1 }, { year: 2019, value: 79.5 }, { year: 2020, value: 78.8 },
    { year: 2021, value: 77.1 }, { year: 2022, value: 77.2 }, { year: 2023, value: 78.4 },
    { year: 2024, value: 78.5 }, { year: 2025, value: 78.6 },
  ],
};

/** Turns a World Bank v2 JSON response into oldest-first year/value pairs, skipping empty years. */
export function parseWorldBank(json: unknown): YearValue[] {
  if (!Array.isArray(json) || !Array.isArray(json[1])) return [];
  return (json[1] as { date?: string; value?: number | null }[])
    .filter((row) => typeof row.value === "number" && row.date)
    .map((row) => ({ year: Number(row.date), value: Math.round((row.value as number) * 10) / 10 }))
    .sort((a, b) => a.year - b.year);
}

export function latest(series: YearValue[]): YearValue | undefined {
  return series[series.length - 1];
}

/** Joins several series into chart rows keyed by year. */
export function mergeSeries(series: Partial<Record<LabourKey, YearValue[]>>, fromYear = 2017) {
  const years = new Set<number>();
  Object.values(series).forEach((s) => s?.forEach((p) => p.year >= fromYear && years.add(p.year)));
  return [...years].sort().map((year) => {
    const row: Record<string, number> = { year };
    for (const [key, s] of Object.entries(series)) {
      const hit = s?.find((p) => p.year === year);
      if (hit) row[key] = hit.value;
    }
    return row;
  });
}

/* ------------------------------------------------------- strategy targets */

export type Strategy = "hes2030" | "wtu2031";

export type Target =
  /** Higher is better; met at or above value */
  | { kind: "min"; value: number; label: string }
  /** Ranking; met at or below value (1 = best) */
  | { kind: "rank"; value: number; label: string };

export type Indicator = {
  id: string;
  strategy: Strategy;
  pillar: string;
  name: string;
  current: number;
  currentLabel: string;
  target: Target;
  asOf: string;
  source: string;
  sourceUrl: string;
  note?: string;
};

export type IndicatorStatus = "Met" | "Close to target" | "Behind";

/** Share of the way to the target, 0–100. */
export function progressToTarget(current: number, target: Target): number {
  if (current <= 0 || target.value <= 0) return 0;
  const ratio = target.kind === "rank" ? target.value / current : current / target.value;
  return Math.min(100, Math.round(ratio * 100));
}

/** Met at the target; "close" within 10% of it; otherwise behind. */
export function indicatorStatus(current: number, target: Target): IndicatorStatus {
  const p = progressToTarget(current, target);
  if (p >= 100) return "Met";
  if (p >= 90) return "Close to target";
  return "Behind";
}

function weightedAverage(pick: (p: (typeof PROGRAMS)[number]) => number): number {
  const grads = PROGRAMS.reduce((s, p) => s + p.graduatesPerYear, 0) || 1;
  const sum = PROGRAMS.reduce((s, p) => s + pick(p) * p.graduatesPerYear, 0);
  return Math.round((sum / grads) * 10) / 10;
}

const OBEF_URL = "https://www.mohesr.gov.ae/Documents/OBF%20University%20Guide%20Version%2011.pdf";
const HES_URL =
  "https://u.ae/en/about-the-uae/strategies-initiatives-and-awards/strategies-plans-and-visions/human-resources-development-and-education/national-strategy-for-higher-education-2030";
const WTU_URL =
  "https://u.ae/en/about-the-uae/strategies-initiatives-and-awards/strategies-plans-and-visions/innovation-and-future-shaping/we-the-uae-2031-vision";
const GTCI_URL = "https://www.globaltalentcompetitivenessindex.org/country/united-arab-emirates/";
const EMIRATISATION_URL = "https://www.wam.ae/en/article/c1betlp-emiratisation-agenda-advances-with-leadership";

export function strategyIndicators(): Indicator[] {
  const employment = weightedAverage((p) => p.employmentRate);
  const relevant = weightedAverage((p) => p.inFieldPct);

  return [
    {
      id: "grad-employment",
      strategy: "hes2030",
      pillar: "Labour-market readiness",
      name: "Graduates employed or in further study within 1 year",
      current: employment,
      currentLabel: `${employment}%`,
      target: { kind: "min", value: 85, label: "85%+ (MoHESR \"high\" band)" },
      asOf: "Class of 2026",
      source: "JobSync partner programs (sample) vs. MoHESR outcome KPI 1.1",
      sourceUrl: OBEF_URL,
    },
    {
      id: "relevant-jobs",
      strategy: "hes2030",
      pillar: "Labour-market readiness",
      name: "Employed graduates in jobs relevant to their degree",
      current: relevant,
      currentLabel: `${relevant}%`,
      target: { kind: "min", value: 85, label: "85%+ (MoHESR \"high\" band)" },
      asOf: "Class of 2026",
      source: "JobSync partner programs (sample) vs. MoHESR outcome KPI 1.2",
      sourceUrl: OBEF_URL,
    },
    {
      id: "emiratisation",
      strategy: "wtu2031",
      pillar: "Forward Society · job opportunities",
      name: "Emiratis in skilled private-sector jobs (firms with 50+ staff)",
      current: 9,
      currentLabel: "9%",
      target: { kind: "min", value: 10, label: "10% by end of 2026" },
      asOf: "Jul 2026",
      source: "MoHRE / Nafis: 95% of firms met the 9% mid-2026 milestone",
      sourceUrl: EMIRATISATION_URL,
      note: "190,000+ Emiratis now work in the private sector across about 32,000 companies.",
    },
    {
      id: "talent-attraction",
      strategy: "wtu2031",
      pillar: "Forward Economy · human capital",
      name: "Global rank in attracting talent",
      current: 3,
      currentLabel: "3rd",
      target: { kind: "rank", value: 10, label: "Top 10 globally" },
      asOf: "GTCI 2025",
      source: "INSEAD Global Talent Competitiveness Index, Attract pillar (25th overall of 135)",
      sourceUrl: GTCI_URL,
    },
  ];
}

export const STRATEGY_INFO: Record<Strategy, { name: string; owner: string; url: string; summary: string }> = {
  hes2030: {
    name: "National Strategy for Higher Education 2030",
    owner: "Ministry of Higher Education & Scientific Research",
    url: HES_URL,
    summary:
      "Equip graduates with the technical and practical skills the labour market needs, measured through MoHESR's outcome-based university KPIs.",
  },
  wtu2031: {
    name: "We the UAE 2031",
    owner: "UAE Government",
    url: WTU_URL,
    summary:
      "Build competitive, productive human capital, create job opportunities for Emiratis and rank in the global top 10 for attracting talent.",
  },
};

export const STRATEGY_SOURCES = [
  { label: "National Strategy for Higher Education 2030 — u.ae", url: HES_URL },
  { label: "MoHESR Outcome-Based Evaluation Framework, University Guidebook v11", url: OBEF_URL },
  { label: "We the UAE 2031 key national indicators — u.ae", url: WTU_URL },
  { label: "Global Talent Competitiveness Index 2025 — UAE", url: GTCI_URL },
  { label: "Emiratisation progress, July 2026 — WAM", url: EMIRATISATION_URL },
  { label: "World Bank Open Data — United Arab Emirates", url: "https://data.worldbank.org/country/united-arab-emirates" },
];
