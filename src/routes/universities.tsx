import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Check, SlidersHorizontal } from "lucide-react";
import { Container, PageHeader, PageShell } from "@/components/site/ui";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { useStore, formatDate } from "@/lib/store";
import { IMPORTANCE_LABEL, UNIVERSITIES } from "@/lib/mock-data";
import type { University } from "@/lib/types";

export const Route = createFileRoute("/universities")({
  head: () => ({
    meta: [
      { title: "Их сургуулиуд — AdmitPath" },
      { name: "description", content: "АНУ-ын их сургуулиудыг элсэлтийн хувь, SAT муж, тестийн болон санхүүгийн бодлогоор шүүж сонгоно уу." },
      { property: "og:title", content: "Их сургуулиуд — AdmitPath" },
      { property: "og:description", content: "Их сургуулиудыг шүүж, үнэлүүлэх сургуулиа сонгоно уу." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: UniversitiesPage,
});

type Filters = { ownership: string[]; test: string[]; aid: string[]; deadline: string[] };

const GROUPS: { key: keyof Filters; title: string; options: { v: string; l: string }[] }[] = [
  { key: "ownership", title: "Өмчийн хэлбэр", options: [{ v: "public", l: "Улсын" }, { v: "private", l: "Хувийн" }] },
  { key: "test", title: "Тестийн бодлого", options: [{ v: "required", l: "Тест шаардлагатай" }, { v: "optional", l: "test-optional" }] },
  { key: "aid", title: "Санхүүгийн бодлого", options: [{ v: "need-blind", l: "need-blind" }, { v: "need-aware", l: "need-aware" }] },
  { key: "deadline", title: "Эцсийн хугацаа", options: [{ v: "nov", l: "11-р сар (эрт)" }, { v: "jan", l: "1-р сар" }, { v: "feb", l: "2-р сар" }] },
];

const deadlineBucket = (d: string) => ({ "11": "nov", "01": "jan", "02": "feb" })[d.slice(5, 7)] ?? "jan";

const match = (u: University, f: Filters) =>
  (!f.ownership.length || f.ownership.includes(u.ownership)) &&
  (!f.test.length || f.test.includes(u.testPolicy)) &&
  (!f.aid.length || f.aid.includes(u.aidPolicy)) &&
  (!f.deadline.length || f.deadline.includes(deadlineBucket(u.deadline)));

function UniversitiesPage() {
  const { state, update } = useStore();
  const navigate = useNavigate();
  const [f, setF] = useState<Filters>({ ownership: [], test: [], aid: [], deadline: [] });
  const [showFilters, setShowFilters] = useState(false);
  const list = useMemo(() => UNIVERSITIES.filter((u) => match(u, f)), [f]);
  const sel = state.selectedUnis;
  const toggle = (id: string) => update((s) => ({ ...s, selectedUnis: s.selectedUnis.includes(id) ? s.selectedUnis.filter((x) => x !== id) : [...s.selectedUnis, id] }));
  const toggleFilter = (k: keyof Filters, v: string) => setF((p) => ({ ...p, [k]: p[k].includes(v) ? p[k].filter((x) => x !== v) : [...p[k], v] }));
  const activeCount = Object.values(f).flat().length;

  return (
    <PageShell>
      <PageHeader eyebrow="Каталог" title="Их сургуулиуд" caption="Статистик нь Common Data Set загварын жишээ өгөгдөл. Бүх сургууль зохиомол." />
      <Container className="pb-8">
        <Button variant="outline" size="sm" className="mb-6 lg:hidden" onClick={() => setShowFilters((v) => !v)}>
          <SlidersHorizontal /> Шүүлтүүр {activeCount > 0 && `(${activeCount})`}
        </Button>
        <div className="grid gap-8 lg:grid-cols-[240px_1fr]">
          <aside className={`${showFilters ? "block" : "hidden"} h-fit space-y-8 lg:sticky lg:top-6 lg:block`}>
            {GROUPS.map((g) => (
              <fieldset key={g.key}>
                <legend className="eyebrow mb-3">{g.title}</legend>
                <div className="space-y-2.5">
                  {g.options.map((o) => (
                    <label key={o.v} className="flex cursor-pointer items-center gap-2.5 text-sm">
                      <Checkbox checked={f[g.key].includes(o.v)} onCheckedChange={() => toggleFilter(g.key, o.v)} />
                      {o.l}
                    </label>
                  ))}
                </div>
              </fieldset>
            ))}
            {activeCount > 0 && <Button variant="link" size="sm" className="px-0" onClick={() => setF({ ownership: [], test: [], aid: [], deadline: [] })}>Шүүлтүүр цэвэрлэх</Button>}
          </aside>

          <div>
            <div className="mb-4 text-sm text-muted-foreground">{list.length} сургууль</div>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {list.map((u) => {
                const on = sel.includes(u.id);
                return (
                  <article key={u.id} onClick={() => toggle(u.id)} className={`group flex cursor-pointer flex-col rounded-[10px] p-6 transition-colors ${on ? "bg-ink text-paper" : "bg-mist hover:bg-fog"}`}>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="text-xl leading-tight">{u.name}</h3>
                        <div className={`mt-1 text-xs ${on ? "text-on-dark-muted" : "text-muted-foreground"}`}>{u.state} · {u.ownership === "public" ? "Улсын" : "Хувийн"}</div>
                      </div>
                      <span role="checkbox" aria-checked={on} aria-label={`${u.name} сонгох`} className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border ${on ? "border-paper bg-paper text-ink" : "border-ink"}`}>
                        {on && <Check className="h-3.5 w-3.5" />}
                      </span>
                    </div>
                    <dl className="mt-8 grid grid-cols-2 gap-y-4 text-sm">
                      <div><dt className={`text-xs ${on ? "text-on-dark-muted" : "text-muted-foreground"}`}>Элсэлтийн хувь</dt><dd className="font-display text-3xl font-bold">{Math.round(u.p0 * 100)}%</dd></div>
                      <div><dt className={`text-xs ${on ? "text-on-dark-muted" : "text-muted-foreground"}`}>SAT 25–75</dt><dd className="font-display text-3xl font-bold">{u.sat25}–{u.sat75}</dd></div>
                      <div><dt className={`text-xs ${on ? "text-on-dark-muted" : "text-muted-foreground"}`}>Эцсийн хугацаа</dt><dd>{formatDate(u.deadline)}</dd></div>
                      <div><dt className={`text-xs ${on ? "text-on-dark-muted" : "text-muted-foreground"}`}>Бодлого</dt><dd>{u.testPolicy === "optional" ? "test-optional" : "Тест шаардана"} · {u.aidPolicy}</dd></div>
                    </dl>
                    <div className={`mt-6 border-t pt-4 text-xs ${on ? "border-hairline text-on-dark-muted" : "border-fog text-muted-foreground"}`}>
                      Эсээ: {IMPORTANCE_LABEL[u.importance.essay]} · Дүн: {IMPORTANCE_LABEL[u.importance.gpa]}
                    </div>
                  </article>
                );
              })}
              {list.length === 0 && <div className="rounded-[10px] border border-dashed border-ash p-12 text-center text-sm text-muted-foreground sm:col-span-2 xl:col-span-3">Шүүлтүүрт тохирох сургууль олдсонгүй.</div>}
            </div>
          </div>
        </div>
      </Container>
      <div className="pointer-events-none sticky bottom-6 z-20 flex justify-center px-5 pb-16">
        <Button
          size="lg"
          disabled={sel.length === 0}
          className="pointer-events-auto shadow-float"
          onClick={() => { update((s) => ({ ...s, pendingEval: true })); navigate({ to: "/result" }); }}
        >
          Сонгосон сургуулиар үнэлэх ({sel.length})
        </Button>
      </div>
    </PageShell>
  );
}
