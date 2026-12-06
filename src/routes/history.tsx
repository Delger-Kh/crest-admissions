import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Area, CartesianGrid, ComposedChart, Legend, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { GitCompare } from "lucide-react";
import { Container, Disclaimer, LevelBadge, PageHeader, PageShell, SectionTitle } from "@/components/site/ui";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { formatDate, useStore, type Outcome } from "@/lib/store";
import { getUniversity } from "@/lib/mock-data";
import { formatGain, formatRange, pct } from "@/lib/probability";
import type { Evaluation } from "@/lib/types";

export const Route = createFileRoute("/history")({
  head: () => ({
    meta: [
      { title: "Үнэлгээний түүх — AdmitPath" },
      { name: "description", content: "Сургууль бүрийн элсэх боломжийн муж хугацааны явцад хэрхэн өөрчлөгдсөнийг хянана уу." },
      { property: "og:title", content: "Үнэлгээний түүх — AdmitPath" },
      { property: "og:description", content: "Элсэх боломжийн мужийн өөрчлөлтийг хянана уу." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: HistoryPage,
});

const STROKES = [
  { stroke: "var(--ink)", dash: undefined },
  { stroke: "var(--hairline)", dash: "6 4" },
  { stroke: "var(--ash)", dash: "2 3" },
  { stroke: "var(--graphite)", dash: "10 3 2 3" },
  { stroke: "var(--ash)", dash: undefined },
  { stroke: "var(--hairline)", dash: undefined },
];

const strokeOf = (i: number) => STROKES[i % STROKES.length] ?? { stroke: "var(--ink)", dash: undefined };

const OUTCOME_LABEL: Record<Outcome, string> = { admitted: "Элссэн", rejected: "Татгалзсан", waitlist: "Хүлээлгийн жагсаалт" };
const mid = (e: Evaluation) => (e.pmin + e.pmax) / 2;

function HistoryPage() {
  const { state, update } = useStore();
  const evals = state.evaluations;
  const [picked, setPicked] = useState<string[]>([]);
  const [compare, setCompare] = useState(false);

  const uniIds = useMemo(() => [...new Set(evals.map((e) => e.uniId))], [evals]);
  const chartData = useMemo(() => {
    const dates = [...new Set(evals.map((e) => e.date))].sort();
    return dates.map((d) => {
      const row: Record<string, unknown> = { date: formatDate(d).slice(5) };
      for (const e of evals.filter((x) => x.date === d)) {
        row[e.uniId] = pct(mid(e));
        row[`${e.uniId}_range`] = [pct(e.pmin), pct(e.pmax)];
      }
      return row;
    });
  }, [evals]);

  const rows = useMemo(() => {
    const sorted = [...evals].sort((a, b) => a.date.localeCompare(b.date));
    const withChange = sorted.map((e, i) => {
      const prev = [...sorted.slice(0, i)].reverse().find((x) => x.uniId === e.uniId);
      return { e, change: prev ? Math.round((mid(e) - mid(prev)) * 1000) / 10 : null };
    });
    return withChange.reverse();
  }, [evals]);

  const togglePick = (id: string) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : p.length >= 2 ? [p[1] ?? id, id] : [...p, id]));
  // Chronological order (older first) so the difference reads as "later − earlier".
  const pair = evals.filter((e) => picked.includes(e.id));

  return (
    <PageShell>
      <PageHeader eyebrow="Түүх" title="Үнэлгээний түүх" caption="Мөр бүр нэг үнэлгээ. Хоёр мөр сонгож харьцуулна уу." />
      <Container className="pb-24">
        {evals.length === 0 ? (
          <div className="rounded-[10px] bg-mist p-12 text-center">
            <p className="text-sm text-muted-foreground">Одоогоор үнэлгээ хийгээгүй байна.</p>
            <Button asChild className="mt-6"><Link to="/universities">Сургууль сонгож үнэлэх</Link></Button>
          </div>
        ) : (
          <>
            <div className="rounded-[10px] bg-mist p-4 md:p-8">
              <div className="h-[340px]">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={chartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                    <CartesianGrid stroke="var(--fog)" vertical={false} />
                    <XAxis dataKey="date" tick={{ fontSize: 11, fill: "var(--ash)" }} axisLine={false} tickLine={false} />
                    <YAxis unit="%" domain={[0, 100]} tick={{ fontSize: 11, fill: "var(--ash)" }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{ borderRadius: 10, border: "1px solid var(--fog)", fontSize: 12 }}
                      formatter={(v: unknown, name: string) => (Array.isArray(v) ? [`${v[0]}–${v[1]}%`, `${getUniversity(name.replace("_range", ""))?.name} (муж)`] : [`${v}%`, getUniversity(name)?.name ?? name])}
                    />
                    <Legend formatter={(v: string) => getUniversity(v)?.name ?? v} wrapperStyle={{ fontSize: 12 }} />
                    {uniIds.map((id, i) => (
                      <Area key={`${id}_r`} dataKey={`${id}_range`} stroke="none" fill={strokeOf(i).stroke} fillOpacity={0.08} legendType="none" connectNulls isAnimationActive={false} />
                    ))}
                    {uniIds.map((id, i) => (
                      <Line key={id} dataKey={id} stroke={strokeOf(i).stroke} {...(strokeOf(i).dash ? { strokeDasharray: strokeOf(i).dash } : {})} strokeWidth={2} dot={{ r: 3, fill: "var(--paper)" }} connectNulls />
                    ))}
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
              <p className="mt-2 text-xs text-muted-foreground">Шугам — мужийн төв утга, сүүдэр — боломжийн муж.</p>
            </div>

            <div className="mt-10 flex items-center justify-between gap-4">
              <span className="text-sm text-muted-foreground">{picked.length}/2 сонгосон</span>
              <Button disabled={pair.length !== 2} onClick={() => setCompare(true)}><GitCompare /> Харьцуулах</Button>
            </div>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[640px] text-sm">
                <thead>
                  <tr className="border-b border-ink text-left text-xs text-muted-foreground">
                    <th className="w-10 py-3" /><th className="font-medium">Огноо</th><th className="font-medium">Их сургууль</th><th className="font-medium">Муж</th><th className="font-medium">Түвшин</th><th className="text-right font-medium">Өөрчлөлт</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map(({ e, change }) => (
                    <tr key={e.id} className={`border-b border-fog transition-colors ${picked.includes(e.id) ? "bg-mist" : ""}`}>
                      <td className="py-3"><Checkbox checked={picked.includes(e.id)} onCheckedChange={() => togglePick(e.id)} aria-label="Харьцуулахаар сонгох" /></td>
                      <td>{formatDate(e.date)}</td>
                      <td className="font-medium">{getUniversity(e.uniId)?.name}</td>
                      <td className="font-display text-lg font-bold">{formatRange(e.pmin, e.pmax)}</td>
                      <td><LevelBadge levels={e.levels} size="sm" /></td>
                      <td className="text-right">{change == null ? <span className="text-muted-foreground">Анхны</span> : <span className="font-semibold">{formatGain(change)}</span>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-6"><Disclaimer /></div>
          </>
        )}
      </Container>

      <section className="bg-mist py-20">
        <Container>
          <SectionTitle title="Бодит үр дүнгээ мэдээлэх" caption="Таны мэдээлэл загварын нарийвчлалыг сайжруулахад нэрээ нууцалж ашиглагдана." />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {(uniIds.length ? uniIds : state.selectedUnis).map((id) => {
              const u = getUniversity(id);
              if (!u) return null;
              const cur = state.outcomes[id];
              return (
                <div key={id} className="rounded-[10px] bg-paper p-6">
                  <h3 className="text-lg">{u.name}</h3>
                  <div className="mt-5 flex flex-wrap gap-2">
                    {(Object.keys(OUTCOME_LABEL) as Outcome[]).map((o) => (
                      <button key={o} onClick={() => update((s) => ({ ...s, outcomes: { ...s.outcomes, [id]: o } }))} className={`rounded-full border px-3 py-1.5 text-xs transition-colors ${cur === o ? "border-ink bg-ink text-paper" : "border-fog hover:border-ink"}`}>
                        {OUTCOME_LABEL[o]}
                      </button>
                    ))}
                  </div>
                  {cur && <p className="mt-4 text-xs text-muted-foreground">Мэдээлсэнд баярлалаа.</p>}
                </div>
              );
            })}
          </div>
        </Container>
      </section>

      <Dialog open={compare} onOpenChange={setCompare}>
        <DialogContent className="max-w-2xl">
          <DialogHeader><DialogTitle className="font-display text-2xl uppercase">Харьцуулалт</DialogTitle></DialogHeader>
          {pair[0] && pair[1] && (
            <div className="grid grid-cols-2 gap-3">
              {pair.map((e) => (
                <div key={e.id} className="rounded-[10px] bg-mist p-5">
                  <div className="text-xs text-muted-foreground">{formatDate(e.date)}</div>
                  <div className="mt-1 font-medium">{getUniversity(e.uniId)?.name}</div>
                  <div className="mt-4 font-display text-4xl font-bold">{formatRange(e.pmin, e.pmax)}</div>
                  <div className="mt-3"><LevelBadge levels={e.levels} size="sm" /></div>
                </div>
              ))}
              <div className="col-span-2 rounded-[10px] border border-ink p-4 text-sm">
                Төв утгын зөрүү: <span className="font-semibold">{formatGain(Math.round((mid(pair[1]) - mid(pair[0])) * 1000) / 10)} пункт</span>
              </div>
              <div className="col-span-2"><Disclaimer /></div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </PageShell>
  );
}
