import { describe, expect, it } from "vitest";

import { matchScore, rankJobs, recommendWorkshops, type Job, type Workshop } from "@/lib/talent-data";

describe("job matching", () => {
  it("scores a match as the share of required skills the person has", () => {
    expect(matchScore(["python", "data"], ["python", "data", "ml"])).toBe(67);
    expect(matchScore(["python"], [])).toBe(0);
  });

  it("lists the best-matching company first", () => {
    const jobs = [
      { id: "a", skills: ["ml", "cloud"], postedHoursAgo: 1 },
      { id: "b", skills: ["python"], postedHoursAgo: 10 },
    ] as Job[];
    expect(rankJobs(["python"], jobs).map((j) => j.id)).toEqual(["b", "a"]);
  });
});

describe("workshop recommendations", () => {
  it("leaves out workshops that only teach skills the person already has", () => {
    const workshops = [
      { id: "known", skills: ["python"], startsInDays: 1 },
      { id: "new", skills: ["cyber"], startsInDays: 1 },
    ] as Workshop[];
    expect(recommendWorkshops(["python"], workshops).map((w) => w.id)).toEqual(["new"]);
  });
});
