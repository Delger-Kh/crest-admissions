import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, Loader2, Wallet } from "lucide-react";
import { Container, Disclaimer, LevelBadge, PageHeader, PageShell } from "@/components/site/ui";
import { Gauge, MissingState } from "@/components/site/ResultBits";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { applicantInput, missingItems, uid, useStore } from "@/lib/store";
import { ESSAY_CRITERIA, IMPORTANCE_LABEL, getUniversity } from "@/lib/mock-data";
import { evaluate, factorLabel, formatRange, type FactorKey } from "@/lib/probability";
import type { University } from "@/lib/types";

export const Route = createFileRoute("/result")({
  head: () => ({
    meta: [
      { title: "Үнэлгээний үр дүн — AdmitPath" },
      { name: "description", content: "Сонгосон сургууль бүрт элсэх боломжийн муж, түвшин, хүчин зүйлсийн задаргаа." },
      { property: "og:title", content: "Үнэлгээний үр дүн — AdmitPath" },
      { property: "og:description", content: "Сургууль бүрт элсэх боломжийн муж ба хүчин зүйлсийн задаргаа." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ResultPage,
});

const FACTORS: { key: FactorKey; label: string }[] = [
  { key: "gpa", label: "Сургуулийн дүн" },
  { key: "test", label: "Тест ба англи хэл" },
  { key: "activities", label: "Хичээлээс гадуурх үйл ажиллагаа" },
  { key: "essay", label: "Эсээ" },
];

function ResultPage() {
  const { state, update, hydrated } = useStore();
  const [loading, setLoading] = useState(true);
  const recorded = useRef(false);
  const missing = missingItems(state);
  const unis = state.selectedUnis.map(getUniversity).filter((u): u is University => !!u);
  const input = applicantInput(state);
  const results = useMemo(() => unis.map((u) => ({ uni: u, r: evaluate(input, u) })), [JSON.stringify(input), state.selectedUnis.join()]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!hydrated) return;
    const t = setTimeout(() => setLoading(false), 2000);
    return () => clearTimeout(t);
  }, [hydrated]);

  useEffect(() => {
    if (loading || recorded.current || !state.pendingEval || missing.length) return;
    recorded.current = true;
    const date = new Date().toISOString().slice(0, 10);
    update((s) => ({
      ...s,
      pendingEval: false,
      evaluations: [...s.evaluations, ...results.map(({ uni, r }) => ({ id: uid(), date, uniId: uni.id, pmin: r.pmin, pmax: r.pmax, levels: r.levels }))],
    }));
  }, [loading]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <PageShell>
      <PageHeader eyebrow="Үнэлгээ" title="Үнэлгээний үр дүн" caption="Нэг тоо биш — боломжийн муж. Хүчин зүйл бүрийн нөлөөг доор задлав." />
      <Container className="pb-24">
        {missing.length > 0 ? (
          <>
            <MissingState items={missing} />
            <div className="mt-6"><Disclaimer /></div>
          </>
        ) : loading ? (
          <div className="flex min-h-[420px] flex-col items-center justify-center gap-5 rounded-[10px] bg-mist" aria-live="polite">
            <Loader2 className="h-8 w-8 animate-spin" strokeWidth={1.5} />
            <div className="font-display text-3xl font-bold uppercase">Үнэлж байна…</div>
            <div className="text-sm text-muted-foreground">{unis.length} сургуулийн статистиктай харьцуулж байна</div>
          </div>
        ) : (
          <Tabs defaultValue={unis[0]?.id ?? ""}>
            <TabsList className="mb-8 h-auto flex-wrap justify-start gap-1 rounded-full bg-mist p-1">
              {results.map(({ uni }) => (
                <TabsTrigger key={uni.id} value={uni.id} className="rounded-full px-4 py-2 data-[state=active]:bg-ink data-[state=active]:text-paper data-[state=active]:shadow-none">
                  {uni.name}
                </TabsTrigger>
              ))}
            </TabsList>
            {results.map(({ uni, r }) => (
              <TabsContent key={uni.id} value={uni.id} className="animate-rise">
                <div className="grid gap-4 lg:grid-cols-[1.3fr_1fr]">
                  <div className="rounded-[10px] bg-mist p-6 md:p-10">
                    <div className="eyebrow">{uni.name} · {uni.state}</div>
                    <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
                      <div className="font-display text-7xl font-bold leading-none md:text-9xl">{formatRange(r.pmin, r.pmax)}</div>
                      <LevelBadge levels={r.levels} />
                    </div>
                    <div className="mt-10"><Gauge pmin={r.pmin} pmax={r.pmax} p0={uni.p0} /></div>
                    <div className="mt-8 grid grid-cols-3 gap-3 border-t border-fog pt-6 text-sm">
                      <div><div className="text-xs text-muted-foreground">Нийт оноо S</div><div className="font-semibold">{r.S.toFixed(2)}</div></div>
                      <div><div className="text-xs text-muted-foreground">Голч дүн (4.0)</div><div className="font-semibold">{r.gpa?.toFixed(2) ?? "—"}</div></div>
                      <div><div className="text-xs text-muted-foreground">Төв утга</div><div className="font-semibold">{Math.round(r.p * 100)}%</div></div>
                    </div>
                  </div>

                  <div className="rounded-[10px] border border-fog p-6 md:p-8">
                    <h3 className="text-xl">Хүчин зүйлсийн задаргаа</h3>
                    <div className="mt-6 space-y-6">
                      {FACTORS.map((f) => {
                        const v = r.components[f.key];
                        return (
                          <div key={f.key}>
                            <div className="flex items-baseline justify-between gap-3 text-sm">
                              <span className="font-medium">{f.label}</span>
                              <span className="shrink-0 text-xs">{factorLabel(v)}</span>
                            </div>
                            <div className="mt-2 h-1.5 rounded-full bg-mist"><div className="h-full rounded-full bg-ink transition-all duration-700" style={{ width: `${Math.round(v * 100)}%` }} /></div>
                            <div className="mt-1.5 flex justify-between text-[11px] text-muted-foreground">
                              <span>{IMPORTANCE_LABEL[uni.importance[f.key === "activities" ? "activities" : f.key]]} · жин {Math.round(r.weights[f.key] * 100)}%</span>
                              <span>{Math.round(v * 100)}/100</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="mt-4 grid gap-4 lg:grid-cols-[1.3fr_1fr]">
                  <div className="rounded-[10px] bg-graphite p-6 text-on-dark md:p-8">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xl">Эсээний шалгуур</h3>
                      <span className="rounded-full border border-hairline px-3 py-1 text-[11px] text-on-dark-muted">Жишээ үнэлгээ</span>
                    </div>
                    <div className="mt-6 space-y-4">
                      {ESSAY_CRITERIA.map((c, i) => {
                        const s = state.essayScores[i] ?? 0;
                        return (
                          <div key={c} className="flex items-center gap-4">
                            <span className="w-44 shrink-0 text-sm sm:w-56">{c}</span>
                            <div className="flex flex-1 gap-1">
                              {[1, 2, 3, 4, 5].map((n) => <span key={n} className={`h-2 flex-1 rounded-full ${n <= s ? "bg-paper" : "bg-hairline"}`} />)}
                            </div>
                            <span className="w-8 text-right font-display text-lg font-bold">{s}/5</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                  <div className="flex flex-col gap-4">
                    {uni.aidPolicy === "need-aware" && (
                      <div className="flex items-start gap-3 rounded-[10px] border border-ink p-6 text-sm">
                        <Wallet className="mt-0.5 h-4 w-4 shrink-0" />
                        <div>
                          Энэ сургууль need-aware тул тусламж хүсэх нь боломжид нөлөөлж болно
                          {state.profile.needAid && <div className="mt-1 text-xs text-muted-foreground">Та профайлдаа санхүүгийн тусламж хүссэн байна.</div>}
                        </div>
                      </div>
                    )}
                    <div className="flex flex-1 flex-col justify-between gap-6 rounded-[10px] bg-ink p-6 text-paper">
                      <div>
                        <div className="font-display text-2xl font-bold uppercase">Боломжоо нэмэх</div>
                        <p className="mt-2 text-sm text-on-dark-muted">what-if шинжилгээ болон эсээний засварын санал.</p>
                      </div>
                      <Button asChild variant="light" className="self-start"><Link to="/recommendations" search={{ uni: uni.id }}>Зөвлөмж харах <ArrowRight /></Link></Button>
                    </div>
                  </div>
                </div>
                <div className="mt-6"><Disclaimer /></div>
              </TabsContent>
            ))}
          </Tabs>
        )}
      </Container>
    </PageShell>
  );
}
