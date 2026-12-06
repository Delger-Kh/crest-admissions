import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type Context, type ReactNode } from "react";
import type { Activity, Evaluation, Material, Profile } from "./types";
import {
  DEFAULT_SELECTED, DEMO_ACTIVITIES, DEMO_MATERIALS, DEMO_PROFILE, HISTORY_SNAPSHOTS, MOCK_ESSAY_SCORES, UNIVERSITIES,
} from "./mock-data";
import { evaluate, type ApplicantInput } from "./probability";
import { sanitizeProfile } from "./validation";

export type Outcome = "admitted" | "rejected" | "waitlist";
export interface User { name: string; email: string }

export interface AppState {
  user: User | null;
  users: (User & { password: string })[];
  profile: Profile;
  activities: Activity[];
  materials: Material[];
  essayScores: number[];
  selectedUnis: string[];
  evaluations: Evaluation[];
  outcomes: Record<string, Outcome>;
  implemented: string[];
  pendingEval: boolean;
}

function seedHistory(): Evaluation[] {
  const list: Evaluation[] = [];
  for (const snap of HISTORY_SNAPSHOTS) {
    for (const id of DEFAULT_SELECTED) {
      const uni = UNIVERSITIES.find((u) => u.id === id)!;
      const r = evaluate(
        { profile: { ...DEMO_PROFILE, sat: snap.sat, toefl: snap.toefl }, activities: DEMO_ACTIVITIES, essayScores: snap.essay },
        uni,
      );
      list.push({ id: `${snap.date}-${id}`, date: snap.date, uniId: id, pmin: r.pmin, pmax: r.pmax, levels: r.levels });
    }
  }
  return list;
}

export const initialState = (): AppState => ({
  user: null,
  users: [{ name: "Болд-Эрдэнэ", email: "demo@admitpath.mn", password: "demo12345" }],
  profile: DEMO_PROFILE,
  activities: DEMO_ACTIVITIES,
  materials: DEMO_MATERIALS,
  essayScores: MOCK_ESSAY_SCORES,
  selectedUnis: DEFAULT_SELECTED,
  evaluations: seedHistory(),
  outcomes: {},
  implemented: [],
  pendingEval: false,
});

const KEY = "admitpath-state-v1";

interface Ctx {
  state: AppState;
  hydrated: boolean;
  update: (fn: (s: AppState) => AppState) => void;
  reset: () => void;
}

// Keep one context instance across hot reloads: a re-evaluated module would otherwise
// create a new context that the already-mounted provider does not supply.
const globalKey = "__admitpath_store_ctx__";
const g = globalThis as unknown as Record<string, Context<Ctx | null> | undefined>;
const StoreContext: Context<Ctx | null> = g[globalKey] ?? (g[globalKey] = createContext<Ctx | null>(null));

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(initialState);
  const [hydrated, setHydrated] = useState(false);
  const loaded = useRef(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(KEY);
      if (raw) setState({ ...initialState(), ...JSON.parse(raw) });
    } catch {
      /* ignore corrupt storage */
    }
    loaded.current = true;
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!loaded.current) return;
    window.localStorage.setItem(KEY, JSON.stringify(state));
  }, [state]);

  const update = useCallback((fn: (s: AppState) => AppState) => setState(fn), []);
  const reset = useCallback(() => setState(initialState()), []);
  const value = useMemo(() => ({ state, hydrated, update, reset }), [state, hydrated, update, reset]);
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}

export const uid = () => Math.random().toString(36).slice(2, 10);

export const formatDate = (iso: string) => iso.slice(0, 10).replaceAll("-", ".");

export const countWords = (t: string) => (t.trim() ? t.trim().split(/\s+/).length : 0);

/** Items missing before an evaluation can run. */
export function missingItems(s: AppState) {
  const out: { label: string; to: "/profile" | "/materials" | "/universities" }[] = [];
  const hasGrades = s.profile.subjects.some((x) => x.score != null && x.credit != null && x.credit > 0);
  if (!hasGrades) out.push({ label: "Сургуулийн дүн", to: "/profile" });
  if (s.profile.toefl == null && s.profile.ielts == null && s.profile.duolingo == null)
    out.push({ label: "Англи хэлний шалгалтын оноо", to: "/profile" });
  if (!s.materials.some((m) => m.kind === "main")) out.push({ label: "Үндсэн эсээ", to: "/materials" });
  if (!s.selectedUnis.length) out.push({ label: "Сонгосон их сургууль", to: "/universities" });
  return out;
}


/** Model input built from the current state (invalid values dropped). */
export function applicantInput(s: AppState): ApplicantInput {
  return { profile: sanitizeProfile(s.profile), activities: s.activities, essayScores: s.essayScores };
}
