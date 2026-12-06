export type Level = "reach" | "target" | "likely";
export type Importance = 0 | 1 | 2 | 3;
export type GradeScale = "100" | "5" | "custom";
export type ActivityLevel = "school" | "city" | "national" | "international";
export type ActivityRole = "founder" | "leader" | "organizer" | "member" | "participant";
export type MaterialKind = "main" | "whyus" | "cv";

/** Share (0–1) of admitted students in each GPA bucket. */
export interface GpaDistribution {
  "3.75-4.0": number;
  "3.5-3.74": number;
  "3.25-3.49": number;
  "3.0-3.24": number;
  "<3.0": number;
}

export interface University {
  id: string;
  name: string;
  state: string;
  ownership: "public" | "private";
  /** Overall admit rate p0 (0–1). */
  p0: number;
  sat25: number;
  sat75: number;
  gpaDistribution: GpaDistribution;
  importance: { gpa: Importance; test: Importance; activities: Importance; essay: Importance };
  testPolicy: "required" | "optional";
  aidPolicy: "need-blind" | "need-aware";
  /** ISO date */
  deadline: string;
}

export interface Subject {
  id: string;
  name: string;
  score: number | null;
  credit: number | null;
}

export interface Profile {
  scale: GradeScale;
  customMax: number;
  subjects: Subject[];
  sat: number | null;
  act: number | null;
  testOptional: boolean;
  toefl: number | null;
  ielts: number | null;
  duolingo: number | null;
  needAid: boolean;
}

export interface Activity {
  id: string;
  name: string;
  type: string;
  role: ActivityRole;
  years: number;
  hours: number;
  level: ActivityLevel;
  description: string;
}

export interface Material {
  id: string;
  kind: MaterialKind;
  source: "file" | "text";
  fileName?: string;
  text?: string;
  words: number;
  status: "processing" | "ready";
  uploadedAt: string;
}

export interface Evaluation {
  id: string;
  date: string;
  uniId: string;
  pmin: number;
  pmax: number;
  levels: Level[];
}
