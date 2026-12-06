/**
 * AdmitPath admission probability model.
 * Every number shown on the result, recommendation and history screens comes from here.
 */
import type {
  Activity,
  ActivityLevel,
  ActivityRole,
  GpaDistribution,
  Level,
  Profile,
  University,
} from "./types";

export const S0 = 0.35;
export const GAMMA = 3.5;
export const RANGE_DELTA = 0.1;

const clamp = (x: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, x));

/* ------------------------------------------------------------------ GPA */

/** MUST 100-point table → letter & 4.0 points. */
const SCALE_100: { min: number; letter: string; points: number }[] = [
  { min: 96, letter: "A", points: 4.0 },
  { min: 91, letter: "A-", points: 3.7 },
  { min: 88, letter: "B+", points: 3.4 },
  { min: 84, letter: "B", points: 3.0 },
  { min: 81, letter: "B-", points: 2.7 },
  { min: 78, letter: "C+", points: 2.4 },
  { min: 74, letter: "C", points: 2.0 },
  { min: 71, letter: "C-", points: 1.7 },
  { min: 68, letter: "D+", points: 1.3 },
  { min: 64, letter: "D", points: 1.0 },
  { min: 60, letter: "D-", points: 0.7 },
  { min: 0, letter: "F", points: 0 },
];

export function convert100(score: number): { letter: string; points: number } {
  const s = Math.round(score);
  const row = SCALE_100.find((r) => s >= r.min);
  return row ? { letter: row.letter, points: row.points } : { letter: "F", points: 0 };
}

/** 5-point scale: 5→4.0, 4→3.0, 3→2.0, 2→1.0, ≤1→0, linear in between. */
export function convert5(score: number): { letter: string; points: number } {
  const points = Math.round(clamp(score - 1, 0, 4) * 100) / 100;
  const letter = points >= 3.7 ? "A" : points >= 2.7 ? "B" : points >= 1.7 ? "C" : points >= 0.7 ? "D" : "F";
  return { letter, points };
}

export function convertScore(score: number, scale: Profile["scale"], customMax = 100) {
  if (scale === "5") return convert5(score);
  if (scale === "custom") return convert100((score / (customMax || 100)) * 100);
  return convert100(score);
}

export function scaleMax(scale: Profile["scale"], customMax: number) {
  return scale === "5" ? 5 : scale === "custom" ? customMax || 100 : 100;
}

/** GPA = Σ(grade·credit) / Σcredit. Returns null when no valid subject. */
export function computeGpa(profile: Pick<Profile, "subjects" | "scale" | "customMax">): number | null {
  const max = scaleMax(profile.scale, profile.customMax);
  let sum = 0;
  let credits = 0;
  for (const s of profile.subjects) {
    if (s.score == null || s.credit == null || s.credit <= 0 || s.score < 0 || s.score > max) continue;
    sum += convertScore(s.score, profile.scale, profile.customMax).points * s.credit;
    credits += s.credit;
  }
  return credits > 0 ? Math.round((sum / credits) * 100) / 100 : null;
}

/* ------------------------------------------------------------------ Components */

const BUCKETS: { key: keyof GpaDistribution; lo: number; hi: number }[] = [
  { key: "<3.0", lo: 2.0, hi: 3.0 },
  { key: "3.0-3.24", lo: 3.0, hi: 3.25 },
  { key: "3.25-3.49", lo: 3.25, hi: 3.5 },
  { key: "3.5-3.74", lo: 3.5, hi: 3.75 },
  { key: "3.75-4.0", lo: 3.75, hi: 4.0 },
];

/** User's GPA percentile inside the school's admitted-GPA distribution (linear inside the bucket). */
export function gpaPercentile(gpa: number, dist: GpaDistribution): number {
  const total = BUCKETS.reduce((a, b) => a + dist[b.key], 0) || 1;
  let below = 0;
  for (const b of BUCKETS) {
    const share = dist[b.key] / total;
    if (gpa >= b.hi) {
      below += share;
      continue;
    }
    if (gpa > b.lo) below += (share * (gpa - b.lo)) / (b.hi - b.lo);
    break;
  }
  return clamp(below);
}

/** SAT position: 25th pct → 0.25, 75th → 0.75, linear outside, clamped 0–1. */
export function satPosition(sat: number, sat25: number, sat75: number): number {
  return clamp(0.25 + (0.5 * (sat - sat25)) / (sat75 - sat25));
}

/** Rough ACT → SAT concordance. */
const ACT_TO_SAT: Record<number, number> = {
  36: 1590, 35: 1540, 34: 1500, 33: 1460, 32: 1430, 31: 1400, 30: 1370, 29: 1340, 28: 1310,
  27: 1280, 26: 1240, 25: 1210, 24: 1180, 23: 1140, 22: 1110, 21: 1080, 20: 1040, 19: 1010,
  18: 970, 17: 930, 16: 890, 15: 850,
};
export const actToSat = (act: number) => ACT_TO_SAT[Math.round(clamp(act, 15, 36))] ?? 800;

/** Normalised English score (0–1): best of TOEFL/120, IELTS/9, (Duolingo−10)/150. */
export function englishScore(p: Pick<Profile, "toefl" | "ielts" | "duolingo">): number | null {
  const vals: number[] = [];
  if (p.toefl != null) vals.push(clamp(p.toefl / 120));
  if (p.ielts != null) vals.push(clamp(p.ielts / 9));
  if (p.duolingo != null) vals.push(clamp((p.duolingo - 10) / 150));
  return vals.length ? Math.max(...vals) : null;
}

export function effectiveSat(p: Pick<Profile, "sat" | "act" | "testOptional">): number | null {
  if (p.testOptional) return null;
  const c = [p.sat, p.act != null ? actToSat(p.act) : null].filter((x): x is number => x != null);
  return c.length ? Math.max(...c) : null;
}

/** S_test = mean(SAT position, English). Missing SAT at a test-required school counts as 0. */
export function testScore(profile: Profile, uni: University): number {
  const sat = effectiveSat(profile);
  const eng = englishScore(profile);
  const parts: number[] = [];
  if (sat != null) parts.push(satPosition(sat, uni.sat25, uni.sat75));
  else if (uni.testPolicy === "required") parts.push(0);
  if (eng != null) parts.push(eng);
  return parts.length ? parts.reduce((a, b) => a + b, 0) / parts.length : 0;
}

const ROLE_SCORE: Record<ActivityRole, number> = {
  founder: 1, leader: 0.9, organizer: 0.7, member: 0.4, participant: 0.25,
};
const LEVEL_SCORE: Record<ActivityLevel, number> = {
  school: 0.25, city: 0.5, national: 0.75, international: 1,
};

/** Rule score of one activity: mean of years, hours, role and level. */
export function activityRuleScore(a: Activity): number {
  const years = clamp(a.years / 4);
  const hours = clamp(a.hours / 20);
  return (years + hours + ROLE_SCORE[a.role] + LEVEL_SCORE[a.level]) / 4;
}

/** «Жишээ үнэлгээ» — deterministic stand-in for the LLM description score. */
export function mockLlmActivityScore(a: Activity): number {
  const len = clamp(a.description.trim().length / 150);
  const quantified = /\d/.test(a.description) ? 1 : 0;
  return clamp(0.3 + 0.4 * len + 0.3 * quantified);
}

/** S_act = mean(rule score, mock LLM score); breadth factor rewards up to 5 activities. */
export function activitiesScore(list: Activity[]) {
  if (!list.length) return { rule: 0, llm: 0, score: 0 };
  const breadth = Math.min(1, list.length / 5);
  const rule = (list.reduce((s, a) => s + activityRuleScore(a), 0) / list.length) * breadth;
  const llm = (list.reduce((s, a) => s + mockLlmActivityScore(a), 0) / list.length) * breadth;
  return { rule, llm, score: (rule + llm) / 2 };
}

/** S_essay = mean criterion score / 5. */
export const essayScore = (scores: number[]) =>
  scores.length ? clamp(scores.reduce((a, b) => a + b, 0) / scores.length / 5) : 0;

/* ------------------------------------------------------------------ Probability */

export const logit = (p: number) => Math.log(p / (1 - p));
export const probabilityAt = (S: number, p0: number) =>
  1 / (1 + Math.exp(-(logit(p0) + GAMMA * (S - S0))));

export function levelOf(p: number): Level {
  if (p < 0.35) return "reach";
  if (p <= 0.65) return "target";
  return "likely";
}

/** Every level the range [pmin, pmax] touches, e.g. ["target","likely"]. */
export function levelsForRange(pmin: number, pmax: number): Level[] {
  const order: Level[] = ["reach", "target", "likely"];
  const a = order.indexOf(levelOf(pmin));
  const b = order.indexOf(levelOf(pmax));
  return order.slice(Math.min(a, b), Math.max(a, b) + 1);
}

export interface ApplicantInput {
  profile: Profile;
  activities: Activity[];
  essayScores: number[];
}

export type FactorKey = "gpa" | "test" | "activities" | "essay";

export interface EvaluationResult {
  gpa: number | null;
  components: Record<FactorKey, number>;
  weights: Record<FactorKey, number>;
  S: number;
  p: number;
  pmin: number;
  pmax: number;
  levels: Level[];
}

export function evaluate(input: ApplicantInput, uni: University): EvaluationResult {
  const gpa = computeGpa(input.profile);
  const components: Record<FactorKey, number> = {
    gpa: gpa == null ? 0 : gpaPercentile(gpa, uni.gpaDistribution),
    test: testScore(input.profile, uni),
    activities: activitiesScore(input.activities).score,
    essay: essayScore(input.essayScores),
  };
  const imp = uni.importance;
  const total = imp.gpa + imp.test + imp.activities + imp.essay || 1;
  const weights: Record<FactorKey, number> = {
    gpa: imp.gpa / total,
    test: imp.test / total,
    activities: imp.activities / total,
    essay: imp.essay / total,
  };
  const S = (Object.keys(components) as FactorKey[]).reduce((s, k) => s + weights[k] * components[k], 0);
  const p = probabilityAt(S, uni.p0);
  const pmin = probabilityAt(S - RANGE_DELTA, uni.p0);
  const pmax = probabilityAt(S + RANGE_DELTA, uni.p0);
  return { gpa, components, weights, S, p, pmin, pmax, levels: levelsForRange(pmin, pmax) };
}

/** Factor label: Сайн / Дунд / Сайжруулах. */
export function factorLabel(score: number): "Сайн" | "Дунд" | "Сайжруулах" {
  if (score >= 0.67) return "Сайн";
  if (score >= 0.4) return "Дунд";
  return "Сайжруулах";
}

export const pct = (p: number) => Math.round(p * 100);
export const formatRange = (pmin: number, pmax: number) => `${pct(pmin)}–${pct(pmax)}%`;
export const formatLevels = (levels: Level[]) => levels.join(" / ");

/* ------------------------------------------------------------------ What-if */

export type WhatIfKey = "sat" | "english" | "essay" | "activity";

export interface WhatIfScenario {
  key: WhatIfKey;
  label: string;
  input: ApplicantInput;
  result: EvaluationResult;
  /** Gain in percentage points of the range midpoint (1 decimal). */
  gain: number;
  time: string;
}

const LEVEL_UP: Record<ActivityLevel, ActivityLevel> = {
  school: "city", city: "national", national: "international", international: "international",
};

/** Build a single what-if change (null when not applicable to this applicant). */
export function buildChange(input: ApplicantInput, key: WhatIfKey): Omit<WhatIfScenario, "result" | "gain"> | null {
  const p = input.profile;
  if (key === "sat") {
    if (p.sat == null || p.testOptional || p.sat >= 1600) return null;
    const to = Math.min(1600, p.sat + 70);
    return { key, label: `SAT ${p.sat} → ${to}`, time: "3 сар", input: { ...input, profile: { ...p, sat: to } } };
  }
  if (key === "english") {
    if (p.toefl != null && p.toefl < 120) {
      const to = Math.min(120, p.toefl + 10);
      return { key, label: `TOEFL ${p.toefl} → ${to}`, time: "2 сар", input: { ...input, profile: { ...p, toefl: to } } };
    }
    if (p.ielts != null && p.ielts < 9) {
      const to = Math.min(9, p.ielts + 0.5);
      return { key, label: `IELTS ${p.ielts} → ${to}`, time: "2 сар", input: { ...input, profile: { ...p, ielts: to } } };
    }
    if (p.duolingo != null && p.duolingo < 160) {
      const to = Math.min(160, p.duolingo + 10);
      return { key, label: `Duolingo ${p.duolingo} → ${to}`, time: "1 сар", input: { ...input, profile: { ...p, duolingo: to } } };
    }
    return null;
  }
  if (key === "essay") {
    if (!input.essayScores.length || input.essayScores.every((s) => s >= 5)) return null;
    const mean = (a: number[]) => a.reduce((x, y) => x + y, 0) / a.length;
    const next = input.essayScores.map((s) => Math.min(5, s + 1));
    return {
      key,
      label: `Эсээний шалгуур бүр +1 (${mean(input.essayScores).toFixed(1)} → ${mean(next).toFixed(1)})`,
      time: "3 долоо хоног",
      input: { ...input, essayScores: next },
    };
  }
  // activity: raise the lowest-level activity by one level
  const order: ActivityLevel[] = ["school", "city", "national", "international"];
  const idx = input.activities
    .map((a, i) => ({ i, l: order.indexOf(a.level) }))
    .filter((x) => x.l < 3)
    .sort((a, b) => a.l - b.l)[0]?.i;
  const a = idx == null ? undefined : input.activities[idx];
  if (idx == null || !a) return null;
  return {
    key,
    label: `«${a.name || "Нэргүй"}» түвшин ахих`,
    time: "6 сар",
    input: { ...input, activities: input.activities.map((x, i) => (i === idx ? { ...x, level: LEVEL_UP[x.level] } : x)) },
  };
}

export const WHATIF_KEYS: WhatIfKey[] = ["sat", "english", "essay", "activity"];

/** Change one input at a time and recompute. Sorted by gain, descending. */
export function whatIf(input: ApplicantInput, uni: University): WhatIfScenario[] {
  const base = evaluate(input, uni);
  const baseMid = (base.pmin + base.pmax) / 2;
  return WHATIF_KEYS.map((k) => buildChange(input, k))
    .filter((s): s is Omit<WhatIfScenario, "result" | "gain"> => s != null)
    .map((s) => {
      const result = evaluate(s.input, uni);
      const gain = Math.round(((result.pmin + result.pmax) / 2 - baseMid) * 1000) / 10;
      return { ...s, result, gain };
    })
    .sort((a, b) => b.gain - a.gain);
}

/** "+3" for gains ≥ 1 point, "+0.4" for smaller ones. */
export const formatGain = (g: number) => {
  const v = Math.abs(g) >= 1 ? Math.round(g).toString() : g.toFixed(1);
  return g >= 0 ? `+${v}` : v;
};
