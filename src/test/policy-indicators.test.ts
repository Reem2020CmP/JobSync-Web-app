import { describe, expect, it } from "vitest";

import { indicatorStatus, parseWorldBank, progressToTarget } from "@/lib/policy-indicators";

describe("strategy indicator status", () => {
  it("marks graduate employment below the 85% Ministry band as behind or close", () => {
    expect(indicatorStatus(76.9, { kind: "min", value: 85, label: "" })).toBe("Behind");
    expect(indicatorStatus(80, { kind: "min", value: 85, label: "" })).toBe("Close to target");
    expect(indicatorStatus(85, { kind: "min", value: 85, label: "" })).toBe("Met");
  });

  it("treats a 3rd-place ranking as meeting a top-10 target", () => {
    expect(indicatorStatus(3, { kind: "rank", value: 10, label: "" })).toBe("Met");
    expect(indicatorStatus(25, { kind: "rank", value: 10, label: "" })).toBe("Behind");
  });

  it("puts 9% Emiratisation at 90% of the way to the 10% target", () => {
    expect(progressToTarget(9, { kind: "min", value: 10, label: "" })).toBe(90);
  });
});

describe("World Bank parsing", () => {
  it("drops empty years and sorts oldest first", () => {
    const json = [{}, [{ date: "2024", value: 63.71 }, { date: "2023", value: null }, { date: "2022", value: 60.4 }]];
    expect(parseWorldBank(json)).toEqual([
      { year: 2022, value: 60.4 },
      { year: 2024, value: 63.7 },
    ]);
  });
});
