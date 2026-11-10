// Sample market data. Swap for a live feed later; the matching helpers stay the same.

export type Skill = {
  id: string;
  name: string;
  /** Graduates and job seekers who list this skill */
  supply: number;
  /** Open roles that require this skill */
  demand: number;
  /** Month-over-month change in demand, % */
  trend: number;
};

export type Job = {
  id: string;
  company: string;
  initials: string;
  sector: string;
  role: string;
  location: string;
  mode: "On-site" | "Hybrid" | "Remote";
  salary: string;
  postedHoursAgo: number;
  openings: number;
  graduateFriendly: boolean;
  skills: string[];
  /** Link to the original listing (live jobs only) */
  url?: string | undefined;
  /** Where the listing came from, e.g. "Bayt.com" (live jobs only) */
  source?: string | undefined;
};

export type Workshop = {
  id: string;
  partner: string;
  title: string;
  certification: string;
  skills: string[];
  weeks: number;
  format: "In-person" | "Online" | "Blended";
  startsInDays: number;
  seatsLeft: number;
  seatsTotal: number;
  cost: string;
  rating: number;
};

export const SKILLS: Skill[] = [
  { id: "python", name: "Python", supply: 1840, demand: 2650, trend: 12 },
  { id: "data", name: "Data Analysis", supply: 2310, demand: 2980, trend: 9 },
  { id: "ml", name: "Machine Learning", supply: 760, demand: 1920, trend: 21 },
  { id: "cloud", name: "Cloud Computing", supply: 940, demand: 2140, trend: 17 },
  { id: "cyber", name: "Cybersecurity", supply: 520, demand: 1610, trend: 15 },
  { id: "react", name: "Frontend (React)", supply: 1650, demand: 1480, trend: 4 },
  { id: "pm", name: "Project Management", supply: 1490, demand: 1730, trend: 6 },
  { id: "uxui", name: "UI/UX Design", supply: 1380, demand: 990, trend: -2 },
  { id: "finance", name: "Financial Analysis", supply: 1960, demand: 1420, trend: 1 },
  { id: "marketing", name: "Digital Marketing", supply: 2720, demand: 1560, trend: -3 },
];

// Sample listings modelled on real UAE employers' graduate and early-career roles.
// Salaries are monthly AED ranges in line with 2026 UAE salary guides (Hays, Cooper Fitch,
// Bayt). Illustrative only: these are not live vacancies.
export const JOBS_NOTE = "Sample roles at real UAE employers · salaries from 2026 UAE salary guides";

export const JOBS: Job[] = [
  {
    id: "j1",
    company: "G42",
    initials: "G42",
    sector: "AI & Technology",
    role: "Graduate Data Analyst",
    location: "Abu Dhabi",
    mode: "On-site",
    salary: "AED 14–18k",
    postedHoursAgo: 3,
    openings: 4,
    graduateFriendly: true,
    skills: ["data", "python"],
  },
  {
    id: "j2",
    company: "e& (Etisalat)",
    initials: "e&",
    sector: "Telecom",
    role: "Associate Cloud Engineer",
    location: "Abu Dhabi",
    mode: "Hybrid",
    salary: "AED 15–19k",
    postedHoursAgo: 6,
    openings: 5,
    graduateFriendly: true,
    skills: ["cloud", "python", "cyber"],
  },
  {
    id: "j3",
    company: "Careem",
    initials: "CA",
    sector: "Technology",
    role: "Machine Learning Engineer (Graduate)",
    location: "Dubai",
    mode: "Hybrid",
    salary: "AED 18–24k",
    postedHoursAgo: 10,
    openings: 2,
    graduateFriendly: true,
    skills: ["ml", "python", "data"],
  },
  {
    id: "j4",
    company: "talabat",
    initials: "TB",
    sector: "Technology",
    role: "Frontend Engineer",
    location: "Dubai",
    mode: "Hybrid",
    salary: "AED 16–21k",
    postedHoursAgo: 15,
    openings: 3,
    graduateFriendly: true,
    skills: ["react", "uxui"],
  },
  {
    id: "j5",
    company: "Emirates NBD",
    initials: "EN",
    sector: "Banking",
    role: "Graduate SOC Analyst",
    location: "Dubai",
    mode: "On-site",
    salary: "AED 13–17k",
    postedHoursAgo: 21,
    openings: 4,
    graduateFriendly: true,
    skills: ["cyber", "cloud"],
  },
  {
    id: "j6",
    company: "DP World",
    initials: "DP",
    sector: "Logistics",
    role: "Graduate Project Coordinator",
    location: "Jebel Ali, Dubai",
    mode: "On-site",
    salary: "AED 11–14k",
    postedHoursAgo: 28,
    openings: 3,
    graduateFriendly: true,
    skills: ["pm", "data"],
  },
  {
    id: "j7",
    company: "Majid Al Futtaim",
    initials: "MF",
    sector: "Retail",
    role: "Digital Marketing Associate",
    location: "Dubai",
    mode: "Hybrid",
    salary: "AED 10–13k",
    postedHoursAgo: 33,
    openings: 2,
    graduateFriendly: true,
    skills: ["marketing", "data"],
  },
  {
    id: "j8",
    company: "Mubadala",
    initials: "MB",
    sector: "Investment",
    role: "Financial Analyst",
    location: "Abu Dhabi",
    mode: "On-site",
    salary: "AED 22–28k",
    postedHoursAgo: 44,
    openings: 1,
    graduateFriendly: false,
    skills: ["finance", "data", "python"],
  },
];

export const WORKSHOPS: Workshop[] = [
  {
    id: "w1",
    partner: "Coastline Tech Academy",
    title: "Cloud Foundations Bootcamp",
    certification: "Cloud Practitioner",
    skills: ["cloud"],
    weeks: 6,
    format: "Blended",
    startsInDays: 5,
    seatsLeft: 7,
    seatsTotal: 30,
    cost: "Free for graduates",
    rating: 4.8,
  },
  {
    id: "w2",
    partner: "Meridian AI Institute",
    title: "Applied Machine Learning Lab",
    certification: "ML Practitioner",
    skills: ["ml", "python"],
    weeks: 8,
    format: "In-person",
    startsInDays: 12,
    seatsLeft: 11,
    seatsTotal: 24,
    cost: "AED 1,450",
    rating: 4.9,
  },
  {
    id: "w3",
    partner: "Shield Cyber School",
    title: "SOC Analyst Hands-on Track",
    certification: "Security Operations Associate",
    skills: ["cyber"],
    weeks: 10,
    format: "In-person",
    startsInDays: 9,
    seatsLeft: 4,
    seatsTotal: 20,
    cost: "Subsidised · AED 600",
    rating: 4.7,
  },
  {
    id: "w4",
    partner: "Coastline Tech Academy",
    title: "Python for Data Careers",
    certification: "Python Data Associate",
    skills: ["python", "data"],
    weeks: 4,
    format: "Online",
    startsInDays: 3,
    seatsLeft: 42,
    seatsTotal: 80,
    cost: "Free for graduates",
    rating: 4.6,
  },
  {
    id: "w5",
    partner: "Northstar PM Collective",
    title: "Agile Project Delivery",
    certification: "Agile Project Associate",
    skills: ["pm"],
    weeks: 3,
    format: "Online",
    startsInDays: 7,
    seatsLeft: 18,
    seatsTotal: 40,
    cost: "AED 750",
    rating: 4.5,
  },
  {
    id: "w6",
    partner: "Pixelhouse Studio",
    title: "Product Design Sprint",
    certification: "UX Design Foundations",
    skills: ["uxui", "react"],
    weeks: 5,
    format: "Blended",
    startsInDays: 15,
    seatsLeft: 9,
    seatsTotal: 18,
    cost: "AED 980",
    rating: 4.7,
  },
  {
    id: "w7",
    partner: "Capital Markets Academy",
    title: "Financial Modelling Workshop",
    certification: "Financial Modelling Associate",
    skills: ["finance"],
    weeks: 4,
    format: "Blended",
    startsInDays: 10,
    seatsLeft: 14,
    seatsTotal: 25,
    cost: "AED 1,100",
    rating: 4.6,
  },
  {
    id: "w8",
    partner: "Brightwave Digital",
    title: "Performance Marketing Lab",
    certification: "Digital Marketing Associate",
    skills: ["marketing", "data"],
    weeks: 3,
    format: "Online",
    startsInDays: 6,
    seatsLeft: 22,
    seatsTotal: 50,
    cost: "Free for graduates",
    rating: 4.4,
  },
];

const skillById = new Map(SKILLS.map((s) => [s.id, s]));

export function getSkill(id: string): Skill | undefined {
  return skillById.get(id);
}

export function skillName(id: string): string {
  return skillById.get(id)?.name ?? id;
}

/** Positive = more open roles than people with the skill (a shortage). */
export function skillGap(skill: Skill): number {
  return skill.demand - skill.supply;
}

/** Share of a role's required skills the person already has, 0–100. */
export function matchScore(userSkills: string[], required: string[]): number {
  if (required.length === 0) return 0;
  const have = new Set(userSkills);
  const matched = required.filter((s) => have.has(s)).length;
  return Math.round((matched / required.length) * 100);
}

export type RankedJob = Job & { score: number; matched: string[]; missing: string[] };

export function rankJobs(userSkills: string[], jobs: Job[] = JOBS): RankedJob[] {
  const have = new Set(userSkills);
  return jobs
    .map((job) => ({
      ...job,
      score: matchScore(userSkills, job.skills),
      matched: job.skills.filter((s) => have.has(s)),
      missing: job.skills.filter((s) => !have.has(s)),
    }))
    .sort((a, b) => b.score - a.score || a.postedHoursAgo - b.postedHoursAgo);
}

export type RankedWorkshop = Workshop & { closes: string[]; impact: number };

/**
 * Workshops that teach skills the person is missing, ranked by how short the market is
 * on those skills. Workshops that only cover skills they already have are left out.
 */
export function recommendWorkshops(
  userSkills: string[],
  workshops: Workshop[] = WORKSHOPS,
): RankedWorkshop[] {
  const have = new Set(userSkills);
  return workshops
    .map((w) => {
      const closes = w.skills.filter((s) => !have.has(s));
      const impact = closes.reduce((sum, id) => {
        const skill = getSkill(id);
        return sum + (skill ? Math.max(skillGap(skill), 0) : 0);
      }, 0);
      return { ...w, closes, impact };
    })
    .filter((w) => w.closes.length > 0)
    .sort((a, b) => b.impact - a.impact || a.startsInDays - b.startsInDays);
}

export function marketTotals(skills: Skill[] = SKILLS) {
  const demand = skills.reduce((s, k) => s + k.demand, 0);
  const supply = skills.reduce((s, k) => s + k.supply, 0);
  const shortages = skills.filter((k) => skillGap(k) > 0).length;
  return { demand, supply, shortages, coverage: Math.round((supply / demand) * 100) };
}

/** Short plain-language advice built from the person's skills and the market. */
export function careerInsight(userSkills: string[]): string {
  const have = new Set(userSkills);
  const topJob = rankJobs(userSkills)[0];
  const missingShortage = [...SKILLS]
    .filter((s) => !have.has(s.id) && skillGap(s) > 0)
    .sort((a, b) => skillGap(b) - skillGap(a))[0];

  if (userSkills.length === 0) {
    return "Pick the skills you have and we'll match you to companies hiring right now.";
  }
  const parts: string[] = [];
  if (topJob && topJob.score > 0) {
    parts.push(
      `You're a ${topJob.score}% match for ${topJob.role} at ${topJob.company}.`,
    );
  }
  if (missingShortage) {
    parts.push(
      `${missingShortage.name} has ${skillGap(missingShortage).toLocaleString()} more open roles than candidates — adding it would widen your options fastest.`,
    );
  } else {
    parts.push("You already cover every high-shortage skill on the market. Strong position.");
  }
  return parts.join(" ");
}

/* ------------------------------------------------------------ live jobs */

/** Bayt.com UAE search pages the live feed can read. Empty slug = all UAE jobs. */
export const LIVE_JOB_CATEGORIES = [
  { id: "all", label: "All UAE jobs", slug: "" },
  { id: "graduate", label: "Graduate", slug: "graduate" },
  { id: "data", label: "Data & AI", slug: "data-analyst" },
  { id: "software", label: "Software", slug: "software-engineer" },
  { id: "cyber", label: "Cybersecurity", slug: "cyber-security" },
] as const;
export type LiveJobCategory = (typeof LIVE_JOB_CATEGORIES)[number]["id"];

export function liveJobsUrl(category: LiveJobCategory): string {
  const slug = LIVE_JOB_CATEGORIES.find((c) => c.id === category)?.slug ?? "";
  return slug ? `https://www.bayt.com/en/uae/jobs/${slug}-jobs/` : "https://www.bayt.com/en/uae/jobs/";
}

export type RawListing = {
  title?: string | undefined;
  company?: string | undefined;
  location?: string | undefined;
  salary?: string | undefined;
  posted?: string | undefined;
  url?: string | undefined;
  summary?: string | undefined;
};

const SKILL_KEYWORDS: Record<string, RegExp> = {
  python: /\bpython\b/i,
  data: /\bdata\b|analyst|analytics|\bsql\b|power ?bi|tableau|reporting/i,
  ml: /machine learning|\bml\b|\bai\b|artificial intelligence|data scien|deep learning|\bllm/i,
  cloud: /\bcloud\b|\baws\b|azure|\bgcp\b|devops|kubernetes/i,
  cyber: /cyber|\bsoc\b|information security|infosec|penetration|security (analyst|engineer|architect|operations)/i,
  react: /\breact\b|front-?end|javascript|typescript|web developer/i,
  pm: /project (manager|coordinator|engineer)|program(me)? manager|scrum|agile|\bpmo\b/i,
  uxui: /\bux\b|\bui\b|user experience|product design/i,
  finance: /financ|accountant|accounting|\baudit|treasury|\bfp&a\b/i,
  marketing: /marketing|\bseo\b|social media|content creator|brand/i,
};

/** Maps a listing's title and summary to the dashboard's skill ids. */
export function inferSkills(text: string): string[] {
  return Object.entries(SKILL_KEYWORDS)
    .filter(([, re]) => re.test(text))
    .map(([id]) => id);
}

/** "Just Now", "16 minutes ago", "2 hours ago", "Yesterday", "3 days ago" -> hours. */
export function parsePostedHours(posted = ""): number {
  const p = posted.toLowerCase();
  const n = Number(p.match(/(\d+)/)?.[1] ?? 1);
  if (/just now|minute|second/.test(p)) return 0;
  if (/hour/.test(p)) return n;
  if (/yesterday/.test(p)) return 24;
  if (/day/.test(p)) return n * 24;
  if (/week/.test(p)) return n * 168;
  if (/month/.test(p)) return n * 720;
  return 48;
}

/** "Apply now to over 12510 jobs in UAE" -> 12510 */
export function parseOpenRoleCount(text = ""): number | null {
  const m = text.match(/over\s+([\d,]+)\s+jobs/i);
  return m?.[1] ? Number(m[1].replace(/,/g, "")) : null;
}

function initialsOf(name: string): string {
  const words = name.replace(/[^\p{L}\p{N}&\s]/gu, " ").split(/\s+/).filter(Boolean);
  return (words.slice(0, 2).map((w) => w[0]).join("") || "?").toUpperCase();
}

const GRADUATE_WORDS = /graduate|fresh|junior|entry|trainee|intern|associate|assistant|\bi\b$/i;

/** Turns one scraped listing into the same Job shape the matching helpers use. */
export function toLiveJob(raw: RawListing, index: number, source = "Bayt.com"): Job | null {
  const title = raw.title?.trim();
  const company = raw.company?.trim();
  if (!title || !company) return null;
  const text = `${title} ${raw.summary ?? ""}`;
  const salary = raw.salary?.trim()
    ? raw.salary
        .replace(/\s*-\s*AED\s*/i, "–")
        .replace(/\s+/g, " ")
        .replace(/^AED 0–/, "Up to AED ")
        .trim()
    : "Salary not listed";
  return {
    id: `live-${index}-${title.slice(0, 20)}`,
    company,
    initials: initialsOf(company),
    sector: source,
    role: title,
    location: (raw.location ?? "UAE").replace(/,\s*UAE$/i, "").trim() || "UAE",
    mode: /remote/i.test(text) ? "Remote" : /hybrid/i.test(text) ? "Hybrid" : "On-site",
    salary,
    postedHoursAgo: parsePostedHours(raw.posted),
    openings: 0,
    graduateFriendly: GRADUATE_WORDS.test(title),
    skills: inferSkills(text),
    url: raw.url,
    source,
  };
}

/**
 * Reads job cards from a Bayt.com search page converted to markdown. Each card starts with
 * a "## [Title](listing-url)" heading followed by the company link, summary, location,
 * optional salary and posted time.
 */
export function parseBaytMarkdown(markdown: string): RawListing[] {
  const blocks = markdown.split(/\n(?=## \[)/).filter((b) => b.startsWith("## ["));
  return blocks.map((block) => {
    const head = block.match(/^## \[(.+?)\]\((\S+?)(?:\s+"[^"]*")?\)/);
    // Company is a profile link, or plain text on the first non-empty line after the heading.
    const plainCompany = block
      .split("\n")
      .slice(1)
      .map((l) => l.trim())
      .find((l) => l.length > 0);
    const company =
      block.match(/\[([^\]]+)\]\(https:\/\/www\.bayt\.com\/en\/company\/[^)]+\)/)?.[1] ??
      (plainCompany && !/^(summary:|\[|!|-)/i.test(plainCompany) ? plainCompany : undefined);
    const summary = block.match(/Summary:\s*\n([^\n]+)/)?.[1];
    const locationLine = block.split("\n").find((l) => /\[UAE\]\(/.test(l) || /-jobs-in-/.test(l));
    const location = locationLine?.match(/\[([^\]]+)\]\(/)?.[1];
    const salary = block.match(/AED\s?[\d,]+(?:\s*-\s*AED\s?[\d,]+)?/)?.[0];
    const posted = block.match(/just now|yesterday|\d+\+?\s+(?:minute|hour|day|week|month)s?\s+ago/i)?.[0];
    return {
      title: head?.[1]
        ?.replace(/\\\|/g, "|")
        .replace(/\s+/g, " ")
        .replace(/[\s|]+$/, "")
        .trim(),
      url: head?.[2],
      company: company?.trim(),
      summary: summary?.trim(),
      location: location && location !== "UAE" ? `${location}, UAE` : "UAE",
      salary: salary ?? "",
      posted: posted ?? "",
    };
  });
}
