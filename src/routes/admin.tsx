import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Lock } from "lucide-react";
import { Container, PageHeader, PageShell } from "@/components/site/ui";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Админ самбар — AdmitPath" },
      { name: "description", content: "Хэрэглэгч, үнэлгээ, системийн гүйцэтгэлийн нэгтгэсэн статистик." },
      { property: "og:title", content: "Админ самбар — AdmitPath" },
      { property: "og:description", content: "Системийн нэгтгэсэн статистик." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AdminPage,
});

type Range = "week" | "month" | "year";
const RANGES: { v: Range; l: string }[] = [{ v: "week", l: "7 хоног" }, { v: "month", l: "Сар" }, { v: "year", l: "Жил" }];

const DATA: Record<Range, { stats: [string, string, string][]; tiers: { name: string; v: number; dot: string }[]; popular: [string, number][] }> = {
  week: {
    stats: [["Хэрэглэгч", "1,284", "+3.1%"], ["Шинэ бүртгэл", "86", "+12%"], ["Үнэлгээ", "412", "+8%"], ["LLM алдааны хувь", "1.2%", "−0.4"], ["Дундаж хариу (сек)", "3.8", "−0.2"]],
    tiers: [{ name: "reach", v: 238, dot: "bg-reach" }, { name: "target", v: 121, dot: "bg-target" }, { name: "likely", v: 53, dot: "bg-likely" }],
    popular: [["Lakeview State University", 132], ["Pinecrest College", 104], ["Redwood Valley University", 88], ["Eastbrook University", 51], ["Northfield University", 24], ["Harbor Institute of Technology", 13]],
  },
  month: {
    stats: [["Хэрэглэгч", "1,284", "+14%"], ["Шинэ бүртгэл", "342", "+21%"], ["Үнэлгээ", "1,736", "+17%"], ["LLM алдааны хувь", "1.6%", "−0.9"], ["Дундаж хариу (сек)", "4.1", "−0.5"]],
    tiers: [{ name: "reach", v: 968, dot: "bg-reach" }, { name: "target", v: 541, dot: "bg-target" }, { name: "likely", v: 227, dot: "bg-likely" }],
    popular: [["Pinecrest College", 512], ["Lakeview State University", 470], ["Redwood Valley University", 344], ["Eastbrook University", 220], ["Northfield University", 128], ["Harbor Institute of Technology", 62]],
  },
  year: {
    stats: [["Хэрэглэгч", "1,284", "—"], ["Шинэ бүртгэл", "1,284", "—"], ["Үнэлгээ", "9,820", "—"], ["LLM алдааны хувь", "2.3%", "—"], ["Дундаж хариу (сек)", "4.6", "—"]],
    tiers: [{ name: "reach", v: 5410, dot: "bg-reach" }, { name: "target", v: 3020, dot: "bg-target" }, { name: "likely", v: 1390, dot: "bg-likely" }],
    popular: [["Pinecrest College", 2810], ["Lakeview State University", 2650], ["Redwood Valley University", 1980], ["Eastbrook University", 1240], ["Northfield University", 760], ["Harbor Institute of Technology", 380]],
  },
};

function AdminPage() {
  const [range, setRange] = useState<Range>("month");
  const d = DATA[range];
  const maxPop = d.popular[0]?.[1] ?? 1;
  return (
    <PageShell>
      <PageHeader eyebrow="Админ" title="Админ самбар" caption="Зөвхөн нэгтгэсэн, нэрээ нууцалсан статистик." />
      <Container className="pb-24">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="inline-flex rounded-full bg-mist p-1" role="tablist">
            {RANGES.map((r) => (
              <button key={r.v} role="tab" aria-selected={range === r.v} onClick={() => setRange(r.v)} className={`rounded-full px-5 py-2 text-sm transition-colors ${range === r.v ? "bg-ink text-paper" : "hover:bg-fog"}`}>{r.l}</button>
            ))}
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground"><Lock className="h-3.5 w-3.5" /> Хэрэглэгчийн эсээ, профайлыг харах эрхгүй</div>
        </div>

        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5">
          {d.stats.map(([k, v, c], i) => (
            <div key={k} className={`rounded-[10px] p-6 ${i === 0 ? "bg-ink text-paper" : "bg-mist"}`}>
              <div className={`text-xs ${i === 0 ? "text-on-dark-muted" : "text-muted-foreground"}`}>{k}</div>
              <div className="mt-4 font-display text-4xl font-bold">{v}</div>
              <div className={`mt-1 text-xs ${i === 0 ? "text-on-dark-muted" : "text-muted-foreground"}`}>{c}</div>
            </div>
          ))}
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-[1.4fr_1fr]">
          <div className="rounded-[10px] border border-fog p-6 md:p-8">
            <div className="mb-6 flex items-end justify-between">
              <h2 className="text-2xl">Түвшний тархалт</h2>
              <div className="flex gap-3 text-xs text-muted-foreground">
                {d.tiers.map((t) => <span key={t.name} className="flex items-center gap-1.5"><span className={`h-1.5 w-1.5 rounded-full ${t.dot}`} />{t.name}</span>)}
              </div>
            </div>
            <div className="h-[260px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={d.tiers} margin={{ left: -10 }}>
                  <CartesianGrid stroke="var(--mist)" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 12, fill: "var(--ash)" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: "var(--ash)" }} axisLine={false} tickLine={false} />
                  <Tooltip cursor={{ fill: "var(--mist)" }} formatter={(v: number) => [v, "Үнэлгээ"]} contentStyle={{ borderRadius: 10, border: "1px solid var(--fog)", fontSize: 12 }} />
                  <Bar dataKey="v" fill="var(--ink)" radius={[6, 6, 0, 0]} maxBarSize={72} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="rounded-[10px] bg-graphite p-6 text-on-dark md:p-8">
            <h2 className="mb-6 text-2xl">Түгээмэл сургуулиуд</h2>
            <ol className="space-y-4">
              {d.popular.map(([n, v], i) => (
                <li key={n}>
                  <div className="flex justify-between text-sm"><span><span className="mr-3 text-on-dark-muted">{String(i + 1).padStart(2, "0")}</span>{n}</span><span>{v}</span></div>
                  <div className="mt-2 h-1 rounded-full bg-hairline"><div className="h-full rounded-full bg-paper" style={{ width: `${(v / maxPop) * 100}%` }} /></div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </Container>
    </PageShell>
  );
}
