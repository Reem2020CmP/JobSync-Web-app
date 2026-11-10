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

export const JOBS: Job[] = [
  {
    id: "j1",
    company: "Noor Analytics",
    initials: "NA",
    sector: "Data & AI",
    role: "Junior Data Analyst",
    location: "Dubai",
    mode: "Hybrid",
    salary: "AED 9–12k",
    postedHoursAgo: 2,
    openings: 4,
    graduateFriendly: true,
    skills: ["data", "python"],
  },
  {
    id: "j2",
    company: "Falcon Cloud Systems",
    initials: "FC",
    sector: "Cloud",
    role: "Associate Cloud Engineer",
    location: "Abu Dhabi",
    mode: "On-site",
    salary: "AED 13–16k",
    postedHoursAgo: 5,
    openings: 6,
    graduateFriendly: true,
    skills: ["cloud", "python", "cyber"],
  },
  {
    id: "j3",
    company: "Dune Labs",
    initials: "DL",
    sector: "Data & AI",
    role: "ML Engineer (Graduate)",
    location: "Dubai",
    mode: "Hybrid",
    salary: "AED 15–19k",
    postedHoursAgo: 9,
    openings: 3,
    graduateFriendly: true,
    skills: ["ml", "python", "data"],
  },
  {
    id: "j4",
    company: "Marina Fintech",
    initials: "MF",
    sector: "Fintech",
    role: "Frontend Developer",
    location: "Dubai",
    mode: "Remote",
    salary: "AED 11–15k",
    postedHoursAgo: 14,
    openings: 2,
    graduateFriendly: true,
    skills: ["react", "uxui"],
  },
  {
    id: "j5",
    company: "Atlas Secure",
    initials: "AS",
    sector: "Security",
    role: "SOC Analyst I",
    location: "Sharjah",
    mode: "On-site",
    salary: "AED 10–13k",
    postedHoursAgo: 20,
    openings: 5,
    graduateFriendly: true,
    skills: ["cyber", "cloud"],
  },
  {
    id: "j6",
    company: "Oasis Health Tech",
    initials: "OH",
    sector: "Health",
    role: "Product Project Coordinator",
    location: "Abu Dhabi",
    mode: "Hybrid",
    salary: "AED 9–11k",
    postedHoursAgo: 26,
    openings: 2,
    graduateFriendly: true,
    skills: ["pm", "data"],
  },
  {
    id: "j7",
    company: "Saffron Retail Group",
    initials: "SR",
    sector: "Retail",
    role: "Growth Marketing Associate",
    location: "Dubai",
    mode: "On-site",
    salary: "AED 8–10k",
    postedHoursAgo: 31,
    openings: 3,
    graduateFriendly: true,
    skills: ["marketing", "data"],
  },
  {
    id: "j8",
    company: "Gulfstream Logistics",
    initials: "GL",
    sector: "Logistics",
    role: "Financial Analyst",
    location: "Jebel Ali",
    mode: "Hybrid",
    salary: "AED 12–14k",
    postedHoursAgo: 40,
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
