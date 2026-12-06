import type { Profile } from "./types";
import { scaleMax } from "./probability";

export const RANGES = {
  sat: [400, 1600],
  act: [1, 36],
  toefl: [0, 120],
  ielts: [0, 9],
  duolingo: [10, 160],
} as const;

export type RangeKey = keyof typeof RANGES;

export function rangeError(key: RangeKey, v: number | null): string | undefined {
  if (v == null) return undefined;
  const [lo, hi] = RANGES[key];
  if (Number.isNaN(v) || v < lo || v > hi) return `${lo}–${hi} хооронд утга оруулна уу`;
  if (key === "ielts" && Math.round(v * 2) !== v * 2) return "IELTS оноо 0.5-ын алхамтай байна";
  return undefined;
}

export function scoreError(score: number | null, profile: Pick<Profile, "scale" | "customMax">) {
  if (score == null) return undefined;
  const max = scaleMax(profile.scale, profile.customMax);
  if (score < 0 || score > max) return `0–${max} хооронд`;
  return undefined;
}

/** Drop out-of-range values so the model never sees invalid input. */
export function sanitizeProfile(p: Profile): Profile {
  const clean = (k: RangeKey) => (rangeError(k, p[k]) ? null : p[k]);
  return {
    ...p,
    sat: clean("sat"),
    act: clean("act"),
    toefl: clean("toefl"),
    ielts: clean("ielts"),
    duolingo: clean("duolingo"),
    subjects: p.subjects.filter((s) => !scoreError(s.score, p)),
  };
}

export const parseNum = (v: string): number | null => (v.trim() === "" ? null : Number(v.replace(",", ".")));
