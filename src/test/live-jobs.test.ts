import { describe, expect, it } from "vitest";

import { inferSkills, parseOpenRoleCount, parsePostedHours, toLiveJob } from "@/lib/talent-data";

describe("live job listings", () => {
  it("reads posted times from the job board", () => {
    expect(parsePostedHours("Just Now")).toBe(0);
    expect(parsePostedHours("16 minutes ago")).toBe(0);
    expect(parsePostedHours("2 hours ago")).toBe(2);
    expect(parsePostedHours("Yesterday")).toBe(24);
    expect(parsePostedHours("3 days ago")).toBe(72);
  });

  it("reads the total UAE openings from the board's summary", () => {
    expect(parseOpenRoleCount("Apply now to over 12510 jobs in UAE and make")).toBe(12510);
    expect(parseOpenRoleCount("no count here")).toBeNull();
  });

  it("maps job titles to dashboard skills", () => {
    expect(inferSkills("Junior Data Analyst – Power BI and Python")).toEqual(["python", "data"]);
    expect(inferSkills("Security Guard")).toEqual([]);
  });

  it("keeps the board's salary and says when none is listed", () => {
    const withPay = toLiveJob({ title: "HR Executive", company: "Asura", salary: "AED 5,509 - AED 7,345" }, 0);
    const noPay = toLiveJob({ title: "Sales Associate", company: "Aevum", salary: "" }, 1);
    expect(withPay?.salary).toBe("AED 5,509–7,345");
    expect(noPay?.salary).toBe("Salary not listed");
    expect(toLiveJob({ title: "", company: "X" }, 2)).toBeNull();
  });
});
