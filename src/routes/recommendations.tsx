import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Check, Clock, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { Container, Disclaimer, LevelBadge, PageHeader, PageShell } from "@/components/site/ui";
import { MissingState } from "@/components/site/ResultBits";
import { Button } from "@/components/ui/button";
import { applicantInput, missingItems, useStore } from "@/lib/store";
import { DEMO_ESSAY, ESSAY_CRITERIA, ESSAY_FEEDBACK, getUniversity } from "@/lib/mock-data";
import { buildChange, evaluate, formatGain, formatRange, whatIf, type WhatIfKey } from "@/lib/probability";
import type { University } from "@/lib/types";

export const Route = createFileRoute("/recommendations")({
  validateSearch: (s: Record<string, unknown>): { uni?: string | undefined } => ({ uni: typeof s["uni"] === "string" ? s["uni"] : undefined }),
  head: () => ({
    meta: [
      { title: "Зөвлөмж — AdmitPath" },
      { name: "description", content: "what-if шинжилгээ болон эсээний засварын санал — ямар өөрчлөлт боломжийг хамгийн их нэмэхийг харна уу." },
      { property: "og:title", content: "Зөвлөмж — AdmitPath" },
      { property: "og:description", content: "what-if шинжилгээ болон эсээний засварын санал." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: RecommendationsPage,
});

const splitSentences = (t: string) => t.split(/(?<=[.!?])\s+/).map((x) => x.trim()).filter(Boolean);

/** Pick the user's sentence most relevant to each criterion (simple heuristics for the prototype). */
function pickSentence(sentences: string[], i: number): string {
  const find = (re: RegExp) => sentences.find((s) => re.test(s));
  const longest = [...sentences].sort((a, b) => b.length - a.length)[0];
  const generic = [...sentences].filter((s) => !/\d/.test(s)).sort((a, b) => a.length - b.length)[0];
  const pick = [
    sentences[0],
    find(/difficult time|hard time|struggl/i) ?? find(/many things/i) ?? generic,
    find(/passionate|make a difference|making a difference|dream/i) ?? sentences[1],
    find(/taught me|changed my life|learned/i) ?? sentences[sentences.length - 1],
    longest,
  ][i];
  return pick ?? sentences[0] ?? "";
}

function RecommendationsPage() {
  const { state, update } = useStore();
  const navigate = useNavigate();
  const search = Route.useSearch();
  const unis = state.selectedUnis.map(getUniversity).filter((u): u is University => !!u);
  const [uniId, setUniId] = useState(search.uni && state.selectedUnis.includes(search.uni) ? search.uni : unis[0]?.id);
  const uni = unis.find((u) => u.id === uniId) ?? unis[0];
  const input = applicantInput(state);
  const missing = missingItems(state);

  const scenarios = useMemo(() => (uni ? whatIf(input, uni) : []), [JSON.stringify(input), uni?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const base = uni ? evaluate(input, uni) : null;

  const main = state.materials.find((m) => m.kind === "main");
  const sentences = splitSentences(main?.text ?? DEMO_ESSAY);
  const weak = ESSAY_CRITERIA.map((c, i) => ({ c, i, score: state.essayScores[i] ?? 0 })).filter((x) => x.score <= 3);

  const isDone = (k: string) => state.implemented.includes(k);
  const toggle = (k: string) => update((s) => ({ ...s, implemented: s.implemented.includes(k) ? s.implemented.filter((x) => x !== k) : [...s.implemented, k] }));

  const reevaluate = () => {
    update((s) => {
      let cur = applicantInput(s);
      let profile = s.profile;
      let activities = s.activities;
      let essayScores = [...s.essayScores];
      for (const k of s.implemented) {
        if (k.startsWith("whatif:")) {
          const ch = buildChange(cur, k.slice(7) as WhatIfKey);
          if (!ch) continue;
          cur = ch.input;
          profile = { ...profile, sat: ch.input.profile.sat, toefl: ch.input.profile.toefl, ielts: ch.input.profile.ielts, duolingo: ch.input.profile.duolingo };
          activities = ch.input.activities;
          essayScores = ch.input.essayScores;
        }
      }
      for (const k of s.implemented) {
        if (k.startsWith("essay:")) {
          const i = Number(k.slice(6));
          essayScores[i] = Math.min(5, (essayScores[i] ?? 0) + 1);
        }
      }
      return { ...s, profile, activities, essayScores, implemented: [], pendingEval: true };
    });
    toast.success("Шинэчилсэн материалаар үнэлж байна");
    navigate({ to: "/result" });
  };

  return (
    <PageShell>
      <PageHeader eyebrow="Зөвлөмж" title="Боломжоо нэмэх" caption="Тооцоо бүр нэг өөрчлөлтийг загварт оруулж дахин бодсон үр дүн." />
      <Container className="pb-24">
        {missing.length > 0 || !uni || !base ? (
          <MissingState items={missing.length ? missing : [{ label: "Сонгосон их сургууль", to: "/universities" }]} />
        ) : (
          <>
            <div className="mb-10 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
              <div className="flex flex-wrap gap-2">
                {unis.map((u) => (
                  <button key={u.id} onClick={() => setUniId(u.id)} className={`rounded-full border px-4 py-2 text-sm transition-colors ${u.id === uni.id ? "border-ink bg-ink text-paper" : "border-fog hover:border-ink"}`}>
                    {u.name}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-3 text-sm">
                <span className="text-muted-foreground">Одоогийн:</span>
                <span className="font-display text-2xl font-bold">{formatRange(base.pmin, base.pmax)}</span>
                <LevelBadge levels={base.levels} size="sm" />
              </div>
            </div>

            <div className="grid gap-10 lg:grid-cols-2">
              <section>
                <div className="mb-6 flex items-end justify-between">
                  <h2 className="text-3xl">what-if шинжилгээ</h2>
                  <span className="text-xs text-muted-foreground">Өсөлтөөр эрэмбэлсэн</span>
                </div>
                <div className="space-y-3">
                  {scenarios.map((s, idx) => {
                    const k = `whatif:${s.key}`;
                    const done = isDone(k);
                    return (
                      <div key={s.key} className={`rounded-[10px] p-6 transition-colors ${done ? "border border-ink bg-paper" : "bg-mist"}`}>
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <div className="text-xs text-muted-foreground">{String(idx + 1).padStart(2, "0")}</div>
                            <div className="mt-1 font-medium">{s.label}: <span className="font-display text-xl font-bold">{formatRange(s.result.pmin, s.result.pmax)}</span> <span className="font-semibold">({formatGain(s.gain)})</span></div>
                          </div>
                          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-fog bg-paper px-3 py-1 text-xs"><Clock className="h-3 w-3" />{s.time}</span>
                        </div>
                        <div className="mt-4 h-1 rounded-full bg-fog">
                          <div className="h-full rounded-full bg-ink" style={{ width: `${Math.min(100, Math.max(2, s.gain * 10))}%` }} />
                        </div>
                        <div className="mt-4 flex items-center justify-between">
                          <LevelBadge levels={s.result.levels} size="sm" />
                          <Button size="sm" variant={done ? "default" : "outline"} onClick={() => toggle(k)}>{done && <Check />}Хэрэгжүүлсэн</Button>
                        </div>
                      </div>
                    );
                  })}
                  {scenarios.length === 0 && <div className="rounded-[10px] border border-dashed border-ash p-10 text-center text-sm text-muted-foreground">Тооцоолох өөрчлөлт олдсонгүй.</div>}
                </div>
              </section>

              <section>
                <div className="mb-6 flex items-end justify-between">
                  <h2 className="text-3xl">Эсээний засварын санал</h2>
                  <span className="text-xs text-muted-foreground">Жишээ үнэлгээ</span>
                </div>
                <div className="space-y-3">
                  {weak.map(({ c, i, score }) => {
                    const k = `essay:${i}`;
                    const done = isDone(k);
                    return (
                      <div key={c} className={`rounded-[10px] p-6 transition-colors ${done ? "border border-ink bg-paper" : "border border-fog"}`}>
                        <div className="flex items-center justify-between gap-4">
                          <h3 className="text-lg">{c}</h3>
                          <span className="font-display text-xl font-bold">{score}/5</span>
                        </div>
                        <blockquote className="mt-4 border-l-2 border-fog pl-4 text-sm italic text-muted-foreground">“{pickSentence(sentences, i)}”</blockquote>
                        <dl className="mt-4 space-y-3 text-sm">
                          <div><dt className="eyebrow">Асуудал</dt><dd className="mt-1">{ESSAY_FEEDBACK[i]?.problem}</dd></div>
                          <div><dt className="eyebrow">Санал болгох чиглэл</dt><dd className="mt-1">{ESSAY_FEEDBACK[i]?.direction}</dd></div>
                        </dl>
                        <div className="mt-5 flex justify-end">
                          <Button size="sm" variant={done ? "default" : "outline"} onClick={() => toggle(k)}>{done && <Check />}Хэрэгжүүлсэн</Button>
                        </div>
                      </div>
                    );
                  })}
                  {weak.length === 0 && <div className="rounded-[10px] bg-mist p-10 text-center text-sm">Бүх шалгуур 4-өөс дээш оноотой байна.</div>}
                </div>
              </section>
            </div>

            <div className="mt-12 flex flex-col items-start justify-between gap-6 rounded-[10px] bg-ink p-6 text-paper md:flex-row md:items-center md:p-8">
              <div>
                <div className="font-display text-2xl font-bold uppercase">{state.implemented.length} санал хэрэгжүүлсэн</div>
                <p className="mt-1 text-sm text-on-dark-muted">Хэрэгжүүлсэн өөрчлөлтүүдийг профайл, эсээнд оруулж дахин тооцоолно.</p>
              </div>
              <Button variant="light" size="lg" onClick={reevaluate}><RefreshCw /> Шинэчилсэн материалаар дахин үнэлэх</Button>
            </div>
            <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
              <Disclaimer />
              <Link to="/history" className="text-sm underline underline-offset-4">Үнэлгээний түүх →</Link>
            </div>
          </>
        )}
      </Container>
    </PageShell>
  );
}
