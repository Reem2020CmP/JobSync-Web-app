// Sample sector, emirate, university and national data, plus the pure helpers that
// turn it into pathways, trackers, heatmaps and forecasts. Swap the arrays for a live
// source later; the helpers and the UI stay the same.
import {
  SKILLS,
  WORKSHOPS,
  getSkill,
  skillGap,
  skillName,
  type Job,
  type Skill,
} from "./talent-data";

/* ---------------------------------------------------------------- shared */

export const EMIRATES = [
  "Abu Dhabi",
  "Dubai",
  "Sharjah",
  "Ajman",
  "Umm Al Quwain",
  "Ras Al Khaimah",
  "Fujairah",
] as const;
export type Emirate = (typeof EMIRATES)[number];

export const SECTORS = [
  "Technology",
  "Finance",
  "Healthcare",
  "Energy",
  "Logistics",
  "Tourism & Hospitality",
  "Government",
  "Retail",
] as const;
export type Sector = (typeof SECTORS)[number];

/** The demand tracker refreshes once a week. */
export const DATA_WEEK_OF = "9 Nov 2026";

// Share of open roles in each emirate
const EMIRATE_DEMAND_SHARE: Record<Emirate, number> = {
  "Abu Dhabi": 0.3,
  Dubai: 0.38,
  Sharjah: 0.13,
  Ajman: 0.06,
  "Umm Al Quwain": 0.02,
  "Ras Al Khaimah": 0.07,
  Fujairah: 0.04,
};

// Share of graduates and job seekers living in each emirate
const EMIRATE_SUPPLY_SHARE: Record<Emirate, number> = {
  "Abu Dhabi": 0.27,
  Dubai: 0.31,
  Sharjah: 0.19,
  Ajman: 0.09,
  "Umm Al Quwain": 0.02,
  "Ras Al Khaimah": 0.08,
  Fujairah: 0.04,
};

// How much each sector leans on each skill (0–1)
const SECTOR_SKILL_WEIGHT: Record<Sector, Record<string, number>> = {
  Technology: { python: 1, data: 0.8, ml: 1, cloud: 1, cyber: 0.8, react: 1, pm: 0.5, uxui: 0.9, finance: 0.1, marketing: 0.3 },
  Finance: { python: 0.5, data: 0.9, ml: 0.5, cloud: 0.4, cyber: 0.7, react: 0.3, pm: 0.5, uxui: 0.2, finance: 1, marketing: 0.3 },
  Healthcare: { python: 0.3, data: 0.7, ml: 0.5, cloud: 0.3, cyber: 0.5, react: 0.2, pm: 0.6, uxui: 0.3, finance: 0.3, marketing: 0.2 },
  Energy: { python: 0.4, data: 0.7, ml: 0.5, cloud: 0.4, cyber: 0.6, react: 0.1, pm: 0.9, uxui: 0.1, finance: 0.5, marketing: 0.1 },
  Logistics: { python: 0.3, data: 0.7, ml: 0.3, cloud: 0.4, cyber: 0.3, react: 0.2, pm: 0.8, uxui: 0.2, finance: 0.4, marketing: 0.3 },
  "Tourism & Hospitality": { python: 0.1, data: 0.4, ml: 0.1, cloud: 0.2, cyber: 0.1, react: 0.3, pm: 0.5, uxui: 0.4, finance: 0.3, marketing: 1 },
  Government: { python: 0.3, data: 0.6, ml: 0.4, cloud: 0.6, cyber: 1, react: 0.3, pm: 0.8, uxui: 0.4, finance: 0.4, marketing: 0.3 },
  Retail: { python: 0.2, data: 0.6, ml: 0.3, cloud: 0.3, cyber: 0.2, react: 0.5, pm: 0.4, uxui: 0.5, finance: 0.4, marketing: 0.9 },
};

/** Stable pseudo-random 0–1 from a string, so sample numbers never change between renders. */
function hash01(key: string): number {
  let h = 2166136261;
  for (let i = 0; i < key.length; i++) {
    h ^= key.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 10000) / 10000;
}

function vary(key: string, spread = 0.3): number {
  return 1 - spread / 2 + hash01(key) * spread;
}

function sectorShare(skillId: string, sector: Sector): number {
  const total = SECTORS.reduce((s, sec) => s + (SECTOR_SKILL_WEIGHT[sec][skillId] ?? 0), 0);
  return total === 0 ? 0 : (SECTOR_SKILL_WEIGHT[sector][skillId] ?? 0) / total;
}

/* ------------------------------------------------------- career pathways */

export type PathwayStep = {
  kind: "course" | "self" | "project" | "apply";
  title: string;
  detail: string;
  weeks: number;
  skills: string[];
  partner?: string;
  certification?: string;
};

export type Pathway = { have: string[]; steps: PathwayStep[]; totalWeeks: number };

/**
 * Step-by-step plan from where the person is today to applying for a role:
 * one course per missing skill (a single workshop can close several), then a
 * portfolio project, then the application. Skills they already have are skipped.
 */
export function buildPathway(job: Job, userSkills: string[]): Pathway {
  const have = new Set(userSkills);
  const missing = job.skills.filter((s) => !have.has(s));
  const covered = new Set<string>();
  const steps: PathwayStep[] = [];

  for (const skill of missing) {
    if (covered.has(skill)) continue;
    const stillMissing = (skills: string[]) =>
      skills.filter((s) => missing.includes(s) && !covered.has(s)).length;
    const best = WORKSHOPS.filter((w) => w.skills.includes(skill)).sort(
      (a, b) => stillMissing(b.skills) - stillMissing(a.skills) || b.rating - a.rating,
    )[0];

    if (best) {
      const closes = best.skills.filter((s) => missing.includes(s) && !covered.has(s));
      closes.forEach((s) => covered.add(s));
      steps.push({
        kind: "course",
        title: best.title,
        partner: best.partner,
        certification: best.certification,
        weeks: best.weeks,
        skills: closes,
        detail: `${best.format} · starts in ${best.startsInDays} days · ${best.cost}`,
      });
    } else {
      covered.add(skill);
      steps.push({
        kind: "self",
        title: `Self-paced ${skillName(skill)} course`,
        weeks: 4,
        skills: [skill],
        detail: "Online, at your own pace",
      });
    }
  }

  steps.push({
    kind: "project",
    title: "Build a portfolio project",
    weeks: 2,
    skills: job.skills,
    detail: `Show ${job.skills.map(skillName).join(", ")} in one real-world project`,
  });
  steps.push({
    kind: "apply",
    title: `Apply: ${job.role} at ${job.company}`,
    weeks: 1,
    skills: [],
    detail: `${job.location} · ${job.salary} / month`,
  });

  return {
    have: job.skills.filter((s) => have.has(s)),
    steps,
    totalWeeks: steps.reduce((sum, s) => sum + s.weeks, 0),
  };
}

/* --------------------------------------------------- live demand tracker */

export type SectorFilter = Sector | "all";
export type EmirateFilter = Emirate | "all";

export function demandFor(skillId: string, sector: SectorFilter, emirate: EmirateFilter): number {
  const skill = getSkill(skillId);
  if (!skill) return 0;
  let value = skill.demand;
  if (sector !== "all") value *= sectorShare(skillId, sector) * vary(skillId + sector);
  if (emirate !== "all") value *= EMIRATE_DEMAND_SHARE[emirate] * vary(skillId + emirate);
  return Math.round(value);
}

/** Week-over-week change in open roles, %. */
export function weeklyChange(skillId: string, sector: SectorFilter, emirate: EmirateFilter): number {
  const skill = getSkill(skillId);
  if (!skill) return 0;
  const noise = (hash01(`${skillId}${sector}${emirate}wk`) - 0.5) * 3;
  return Math.round((skill.trend / 4 + noise) * 10) / 10;
}

export type TrackedSkill = { id: string; name: string; demand: number; change: number };

export function topSkills(sector: SectorFilter, emirate: EmirateFilter): TrackedSkill[] {
  return SKILLS.map((s) => ({
    id: s.id,
    name: s.name,
    demand: demandFor(s.id, sector, emirate),
    change: weeklyChange(s.id, sector, emirate),
  })).sort((a, b) => b.demand - a.demand);
}

const WEEKS = 8;

export function weekLabels(): string[] {
  const end = Date.UTC(2026, 10, 9);
  return Array.from({ length: WEEKS }, (_, i) =>
    new Date(end - (WEEKS - 1 - i) * 7 * 86400000).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      timeZone: "UTC",
    }),
  );
}

/** Eight weekly points per skill, ending this week. */
export function weeklySeries(skillIds: string[], sector: SectorFilter, emirate: EmirateFilter) {
  const labels = weekLabels();
  return labels.map((week, k) => {
    const row: Record<string, string | number> = { week };
    for (const id of skillIds) {
      const now = demandFor(id, sector, emirate);
      const rate = weeklyChange(id, sector, emirate) / 100;
      const jitter = 1 + (hash01(`${id}${sector}${emirate}${k}`) - 0.5) * 0.03;
      row[id] = k === WEEKS - 1 ? now : Math.round((now / Math.pow(1 + rate, WEEKS - 1 - k)) * jitter);
    }
    return row;
  });
}

export function topSkillBySector(emirate: EmirateFilter) {
  return SECTORS.map((sector) => {
    const top = topSkills(sector, emirate)[0];
    return { sector, skill: top?.name ?? "", demand: top?.demand ?? 0, change: top?.change ?? 0 };
  });
}

/* -------------------------------------------------------- skills heatmap */

export type HeatCell = { demand: number; supply: number; gap: number; shortagePct: number };

/** Open roles vs. graduates for one skill in one emirate. shortagePct < 0 means surplus. */
export function heatCell(skillId: string, emirate: Emirate): HeatCell {
  const skill = getSkill(skillId);
  if (!skill) return { demand: 0, supply: 0, gap: 0, shortagePct: 0 };
  const demand = demandFor(skillId, "all", emirate);
  const supply = Math.round(skill.supply * EMIRATE_SUPPLY_SHARE[emirate] * vary(`${skillId}${emirate}s`));
  const gap = demand - supply;
  return { demand, supply, gap, shortagePct: Math.round((gap / Math.max(demand, 1)) * 100) };
}

/* ------------------------------------------------------ program insights */

export type Program = {
  id: string;
  university: string;
  name: string;
  graduatesPerYear: number;
  taught: string[];
  /** Skills employers expect from graduates of this program */
  relevant: string[];
  employmentRate: number;
  medianSalary: number;
  monthsToJob: number;
  inFieldPct: number;
  topEmployers: string[];
  cohorts: { year: string; employed: number }[];
};

const cohorts = (rates: number[]) =>
  rates.map((employed, i) => ({ year: String(2022 + i), employed }));

export const PROGRAMS: Program[] = [
  {
    id: "p1",
    university: "Gulf Institute of Technology",
    name: "BSc Computer Science",
    graduatesPerYear: 420,
    taught: ["python", "react", "data"],
    relevant: ["python", "react", "data", "cloud", "cyber", "ml", "uxui"],
    employmentRate: 84,
    medianSalary: 12500,
    monthsToJob: 3.1,
    inFieldPct: 78,
    topEmployers: ["Falcon Cloud Systems", "Marina Fintech", "Dune Labs"],
    cohorts: cohorts([79, 80, 82, 83, 84]),
  },
  {
    id: "p2",
    university: "Al Noor University",
    name: "BBA Business Administration",
    graduatesPerYear: 610,
    taught: ["pm", "finance", "marketing"],
    relevant: ["pm", "finance", "marketing", "data", "python"],
    employmentRate: 71,
    medianSalary: 9200,
    monthsToJob: 4.6,
    inFieldPct: 62,
    topEmployers: ["Gulfstream Logistics", "Saffron Retail Group", "Oasis Health Tech"],
    cohorts: cohorts([74, 72, 71, 70, 71]),
  },
  {
    id: "p3",
    university: "Emirates Coast College",
    name: "BSc Data Science",
    graduatesPerYear: 180,
    taught: ["python", "data", "ml"],
    relevant: ["python", "data", "ml", "cloud", "finance"],
    employmentRate: 89,
    medianSalary: 14100,
    monthsToJob: 2.4,
    inFieldPct: 85,
    topEmployers: ["Noor Analytics", "Dune Labs", "Marina Fintech"],
    cohorts: cohorts([81, 84, 86, 88, 89]),
  },
  {
    id: "p4",
    university: "Al Noor University",
    name: "BA Digital Media & Marketing",
    graduatesPerYear: 350,
    taught: ["marketing", "uxui"],
    relevant: ["marketing", "uxui", "data", "react", "pm"],
    employmentRate: 64,
    medianSalary: 8300,
    monthsToJob: 5.2,
    inFieldPct: 55,
    topEmployers: ["Saffron Retail Group", "Marina Fintech"],
    cohorts: cohorts([70, 68, 66, 65, 64]),
  },
  {
    id: "p5",
    university: "Gulf Institute of Technology",
    name: "BEng Network & Security",
    graduatesPerYear: 210,
    taught: ["cyber", "cloud"],
    relevant: ["cyber", "cloud", "python", "data", "pm"],
    employmentRate: 91,
    medianSalary: 13800,
    monthsToJob: 2.0,
    inFieldPct: 88,
    topEmployers: ["Atlas Secure", "Falcon Cloud Systems"],
    cohorts: cohorts([85, 87, 89, 90, 91]),
  },
];

export type CurriculumGap = { skill: Skill; gap: number };

/** Skills employers expect from this program that it doesn't teach, biggest market shortage first. */
export function curriculumGaps(program: Program): CurriculumGap[] {
  const taught = new Set(program.taught);
  return program.relevant
    .filter((id) => !taught.has(id))
    .map((id) => getSkill(id))
    .filter((s): s is Skill => Boolean(s))
    .map((skill) => ({ skill, gap: skillGap(skill) }))
    .sort((a, b) => b.gap - a.gap);
}

export function curriculumCoverage(program: Program): number {
  if (program.relevant.length === 0) return 0;
  const taught = new Set(program.taught);
  const hit = program.relevant.filter((s) => taught.has(s)).length;
  return Math.round((hit / program.relevant.length) * 100);
}

/* ------------------------------------------------------ policy dashboard */

export const FORECAST_YEARS = [2026, 2027, 2028, 2029, 2030] as const;
const SUPPLY_GROWTH = 0.04;

export function forecastSkill(skill: Skill, year: number) {
  const t = year - 2026;
  const demand = Math.round(skill.demand * Math.pow(1 + (skill.trend / 100) * 0.6, t));
  const supply = Math.round(skill.supply * Math.pow(1 + SUPPLY_GROWTH, t));
  return { demand, supply, shortfall: demand - supply };
}

/** Projected shortfall per year for the given skills. */
export function shortfallSeries(skillIds: string[]) {
  return FORECAST_YEARS.map((year) => {
    const row: Record<string, number> = { year };
    for (const id of skillIds) {
      const skill = getSkill(id);
      if (skill) row[id] = forecastSkill(skill, year).shortfall;
    }
    return row;
  });
}

export function nationalShortfall(year: number): number {
  return SKILLS.reduce((sum, s) => sum + Math.max(forecastSkill(s, year).shortfall, 0), 0);
}

export function topForecastShortages(count = 5): Skill[] {
  return [...SKILLS]
    .sort((a, b) => forecastSkill(b, 2030).shortfall - forecastSkill(a, 2030).shortfall)
    .slice(0, count);
}

export const EMPLOYMENT_TREND = [
  { year: "2020", graduates: 38200, employedPct: 68, monthsToJob: 5.8 },
  { year: "2021", graduates: 40100, employedPct: 66, monthsToJob: 6.1 },
  { year: "2022", graduates: 41800, employedPct: 71, monthsToJob: 5.2 },
  { year: "2023", graduates: 43900, employedPct: 74, monthsToJob: 4.7 },
  { year: "2024", graduates: 45600, employedPct: 76, monthsToJob: 4.3 },
  { year: "2025", graduates: 47300, employedPct: 77, monthsToJob: 4.0 },
  { year: "2026", graduates: 49100, employedPct: 79, monthsToJob: 3.7 },
];

const SECTOR_ACTION: Record<Sector, string> = {
  Technology: "Expand funded seats in cloud and AI programs",
  Finance: "Add data and Python modules to finance degrees",
  Healthcare: "Launch health-data apprenticeships with hospitals",
  Energy: "Co-fund project management certifications",
  Logistics: "Partner on supply-chain analytics bootcamps",
  "Tourism & Hospitality": "Upskill graduates in digital marketing tools",
  Government: "Scale national cybersecurity academies",
  Retail: "Support e-commerce and UX short courses",
};

export type SectorOutlook = {
  sector: Sector;
  growth: number;
  shortfall2030: number;
  priority: "High" | "Medium" | "Low";
  action: string;
};

export function sectorOutlook(): SectorOutlook[] {
  const rows = SECTORS.map((sector) => {
    const weights = SKILLS.map((s) => SECTOR_SKILL_WEIGHT[sector][s.id] ?? 0);
    const totalW = weights.reduce((a, b) => a + b, 0) || 1;
    const growth = SKILLS.reduce((sum, s, i) => sum + s.trend * 0.6 * (weights[i] ?? 0), 0) / totalW;
    const shortfall2030 = SKILLS.reduce(
      (sum, s) => sum + Math.max(forecastSkill(s, 2030).shortfall, 0) * sectorShare(s.id, sector),
      0,
    );
    return {
      sector,
      growth: Math.round(growth * 10) / 10,
      shortfall2030: Math.round(shortfall2030),
      action: SECTOR_ACTION[sector],
    };
  }).sort((a, b) => b.shortfall2030 - a.shortfall2030);

  return rows.map((r, i) => ({
    ...r,
    priority: i < 3 ? "High" : i < 6 ? "Medium" : "Low",
  }));
}
