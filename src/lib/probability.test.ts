import { describe, expect, it } from "vitest";
import {
  computeGpa, convert100, evaluate, gpaPercentile, levelsForRange, probabilityAt, satPosition, whatIf,
} from "./probability";
import { DEMO_ACTIVITIES, DEMO_PROFILE, MOCK_ESSAY_SCORES, UNIVERSITIES } from "./mock-data";

describe("GPA conversion (MUST 100-point scale)", () => {
  it("maps boundaries exactly", () => {
    expect(convert100(96).points).toBe(4.0);
    expect(convert100(95).points).toBe(3.7);
    expect(convert100(88).points).toBe(3.4);
    expect(convert100(84).points).toBe(3.0);
    expect(convert100(60).points).toBe(0.7);
    expect(convert100(59).points).toBe(0);
  });
  it("weights by credit", () => {
    const gpa = computeGpa({
      scale: "100", customMax: 100,
      subjects: [
        { id: "1", name: "a", score: 97, credit: 3 },
        { id: "2", name: "b", score: 85, credit: 1 },
      ],
    });
    expect(gpa).toBe(3.75);
  });
});

describe("components", () => {
  it("SAT 25th percentile = 0.25 and 75th = 0.75", () => {
    expect(satPosition(1300, 1300, 1450)).toBe(0.25);
    expect(satPosition(1450, 1300, 1450)).toBe(0.75);
    expect(satPosition(900, 1300, 1450)).toBe(0);
  });
  it("GPA 4.0 is the top of the distribution", () => {
    expect(gpaPercentile(4.0, UNIVERSITIES[0]!.gpaDistribution)).toBeCloseTo(1);
  });
});

describe("probability", () => {
  it("returns p0 when S equals S0 = 0.35", () => {
    expect(probabilityAt(0.35, 0.25)).toBeCloseTo(0.25);
  });
  it("shows both levels when the range crosses 65%", () => {
    expect(levelsForRange(0.6, 0.7)).toEqual(["target", "likely"]);
    expect(levelsForRange(0.1, 0.3)).toEqual(["reach"]);
  });
  it("range is P(S−0.1)..P(S+0.1)", () => {
    const r = evaluate({ profile: DEMO_PROFILE, activities: DEMO_ACTIVITIES, essayScores: MOCK_ESSAY_SCORES }, UNIVERSITIES[3]!);
    expect(r.pmin).toBeCloseTo(probabilityAt(r.S - 0.1, 0.25));
    expect(r.pmax).toBeCloseTo(probabilityAt(r.S + 0.1, 0.25));
  });
  it("what-if TOEFL +10 raises the chance and list is sorted by gain", () => {
    const list = whatIf({ profile: DEMO_PROFILE, activities: DEMO_ACTIVITIES, essayScores: MOCK_ESSAY_SCORES }, UNIVERSITIES[3]!);
    const toefl = list.find((s) => s.key === "english")!;
    expect(toefl.label).toBe("TOEFL 96 → 106");
    expect(toefl.gain).toBeGreaterThan(0);
    for (let i = 1; i < list.length; i++) expect(list[i - 1]!.gain).toBeGreaterThanOrEqual(list[i]!.gain);
  });
});
