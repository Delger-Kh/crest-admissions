import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowDown, ArrowRight, ArrowUp, GripVertical, Lightbulb, Plus, Trash2 } from "lucide-react";
import { Container, Label, PageHeader, PageShell } from "@/components/site/ui";
import { Autosave } from "@/components/site/Autosave";
import { Button } from "@/components/ui/button";
import { useStore, uid } from "@/lib/store";
import { ACTIVITY_TYPES, LEVEL_LABEL, ROLE_LABEL } from "@/lib/mock-data";
import { activityRuleScore, mockLlmActivityScore } from "@/lib/probability";
import { parseNum } from "@/lib/validation";
import type { Activity, ActivityLevel, ActivityRole } from "@/lib/types";

export const Route = createFileRoute("/activities")({
  head: () => ({
    meta: [
      { title: "Хичээлээс гадуурх үйл ажиллагаа — AdmitPath" },
      { name: "description", content: "10 хүртэлх хичээлээс гадуурх үйл ажиллагаагаа оруулж, ач холбогдлоор нь эрэмбэлнэ үү." },
      { property: "og:title", content: "Хичээлээс гадуурх үйл ажиллагаа — AdmitPath" },
      { property: "og:description", content: "10 хүртэлх хичээлээс гадуурх үйл ажиллагаагаа оруулж эрэмбэлнэ үү." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ActivitiesPage,
});

const MAX = 10;
const DESC_MAX = 150;

function ActivitiesPage() {
  const { state, update } = useStore();
  const list = state.activities;
  const [limitError, setLimitError] = useState(false);
  const [dragId, setDragId] = useState<string | null>(null);
  const [overId, setOverId] = useState<string | null>(null);

  const setList = (next: Activity[]) => update((s) => ({ ...s, activities: next }));
  const patch = (id: string, p: Partial<Activity>) => setList(list.map((a) => (a.id === id ? { ...a, ...p } : a)));
  const move = (from: number, to: number) => {
    if (to < 0 || to >= list.length) return;
    const next = [...list];
    const [x] = next.splice(from, 1);
    if (!x) return;
    next.splice(to, 0, x);
    setList(next);
  };
  const add = () => {
    if (list.length >= MAX) return setLimitError(true);
    setLimitError(false);
    setList([...list, { id: uid(), name: "", type: ACTIVITY_TYPES[0] ?? "Бусад", role: "member", years: 1, hours: 2, level: "school", description: "" }]);
  };

  return (
    <PageShell>
      <PageHeader eyebrow="Профайл" title="Хичээлээс гадуурх үйл ажиллагаа" caption="Хамгийн чухлаас нь эхлэн эрэмбэлнэ. Чирж эсвэл сумаар дарааллыг өөрчилнө." />
      <Container className="pb-24">
        <div className="mb-6 flex flex-col gap-4 rounded-[10px] bg-ink p-5 text-paper sm:flex-row sm:items-center sm:justify-between">
          <span className="flex items-center gap-3 text-sm"><Lightbulb className="h-4 w-4 shrink-0" /> Нөлөө, үр дүнгээ тоогоор бичээрэй</span>
          <div className="flex items-center gap-4">
            <span className="text-xs text-on-dark-muted">{list.length} / {MAX}</span>
            <Autosave watch={list} />
          </div>
        </div>

        <ol className="space-y-3">
          {list.map((a, i) => {
            const len = a.description.length;
            return (
              <li
                key={a.id}
                draggable
                onDragStart={(e) => { setDragId(a.id); e.dataTransfer.effectAllowed = "move"; }}
                onDragOver={(e) => { e.preventDefault(); setOverId(a.id); }}
                onDragLeave={() => setOverId(null)}
                onDrop={(e) => {
                  e.preventDefault();
                  const from = list.findIndex((x) => x.id === dragId);
                  if (from >= 0) move(from, i);
                  setDragId(null); setOverId(null);
                }}
                onDragEnd={() => { setDragId(null); setOverId(null); }}
                className={`rounded-[10px] bg-mist p-5 transition-all md:p-7 ${dragId === a.id ? "opacity-40" : ""} ${overId === a.id && dragId !== a.id ? "ring-2 ring-ink" : ""}`}
              >
                <div className="mb-5 flex items-center gap-3">
                  <GripVertical className="h-5 w-5 cursor-grab text-ash active:cursor-grabbing" aria-hidden />
                  <span className="font-display text-2xl font-bold">{String(i + 1).padStart(2, "0")}</span>
                  <span className="ml-auto hidden text-xs text-muted-foreground sm:inline">
                    Дүрмийн оноо {Math.round(activityRuleScore(a) * 100)} · Жишээ үнэлгээ {Math.round(mockLlmActivityScore(a) * 100)}
                  </span>
                  <div className="ml-auto flex gap-1 sm:ml-2">
                    <button onClick={() => move(i, i - 1)} disabled={i === 0} className="grid h-8 w-8 place-items-center rounded-full hover:bg-fog disabled:opacity-30" aria-label="Дээш зөөх"><ArrowUp className="h-4 w-4" /></button>
                    <button onClick={() => move(i, i + 1)} disabled={i === list.length - 1} className="grid h-8 w-8 place-items-center rounded-full hover:bg-fog disabled:opacity-30" aria-label="Доош зөөх"><ArrowDown className="h-4 w-4" /></button>
                    <button onClick={() => { setList(list.filter((x) => x.id !== a.id)); setLimitError(false); }} className="grid h-8 w-8 place-items-center rounded-full hover:bg-fog" aria-label="Устгах"><Trash2 className="h-4 w-4" /></button>
                  </div>
                </div>
                <div className="grid gap-5 md:grid-cols-3 lg:grid-cols-6">
                  <div className="md:col-span-2">
                    <Label htmlFor={`n-${a.id}`}>Нэр</Label>
                    <input id={`n-${a.id}`} value={a.name} onChange={(e) => patch(a.id, { name: e.target.value })} className="field-line mt-1" placeholder="Жишээ: Робот техникийн клуб" maxLength={80} />
                  </div>
                  <div>
                    <Label htmlFor={`t-${a.id}`}>Төрөл</Label>
                    <select id={`t-${a.id}`} value={a.type} onChange={(e) => patch(a.id, { type: e.target.value })} className="field-line mt-1">
                      {ACTIVITY_TYPES.map((t) => <option key={t}>{t}</option>)}
                    </select>
                  </div>
                  <div>
                    <Label htmlFor={`r-${a.id}`}>Үүрэг</Label>
                    <select id={`r-${a.id}`} value={a.role} onChange={(e) => patch(a.id, { role: e.target.value as ActivityRole })} className="field-line mt-1">
                      {Object.entries(ROLE_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-4 md:col-span-2">
                    <div>
                      <Label htmlFor={`y-${a.id}`}>Үргэлжилсэн жил</Label>
                      <input id={`y-${a.id}`} type="number" min={0} max={6} value={a.years} onChange={(e) => patch(a.id, { years: Math.max(0, Math.min(6, parseNum(e.target.value) ?? 0)) })} className="field-line mt-1" />
                    </div>
                    <div>
                      <Label htmlFor={`h-${a.id}`}>Долоо хоногт цаг</Label>
                      <input id={`h-${a.id}`} type="number" min={0} max={40} value={a.hours} onChange={(e) => patch(a.id, { hours: Math.max(0, Math.min(40, parseNum(e.target.value) ?? 0)) })} className="field-line mt-1" />
                    </div>
                  </div>
                  <div className="md:col-span-3 lg:col-span-2">
                    <Label>Түвшин</Label>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {(Object.keys(LEVEL_LABEL) as ActivityLevel[]).map((l) => (
                        <button key={l} onClick={() => patch(a.id, { level: l })} className={`rounded-full border px-3 py-1 text-xs transition-colors ${a.level === l ? "border-ink bg-ink text-paper" : "border-fog bg-paper hover:border-ink"}`}>
                          {LEVEL_LABEL[l]}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="md:col-span-3 lg:col-span-4">
                    <div className="flex justify-between">
                      <Label htmlFor={`d-${a.id}`}>Тайлбар</Label>
                      <span className={`text-xs ${len >= DESC_MAX ? "text-ink font-semibold" : "text-muted-foreground"}`}>{len}/{DESC_MAX}</span>
                    </div>
                    <textarea id={`d-${a.id}`} rows={2} maxLength={DESC_MAX} value={a.description} onChange={(e) => patch(a.id, { description: e.target.value })} className="field-line mt-1 resize-none" placeholder="Жишээ: 30 сурагчтай клубыг удирдаж, 3 тэмцээнд түрүүлсэн" />
                  </div>
                </div>
              </li>
            );
          })}
        </ol>

        {list.length === 0 && (
          <div className="rounded-[10px] border border-dashed border-ash p-12 text-center text-sm text-muted-foreground">
            Одоогоор хичээлээс гадуурх үйл ажиллагаа нэмээгүй байна.
          </div>
        )}

        {limitError && <p role="alert" className="mt-4 rounded-md border border-reach px-4 py-3 text-sm text-reach">Хамгийн ихдээ 10 хичээлээс гадуурх үйл ажиллагаа оруулна</p>}

        <div className="mt-8 flex flex-wrap justify-between gap-3">
          <Button variant="outline" onClick={add}><Plus /> Хичээлээс гадуурх үйл ажиллагаа нэмэх</Button>
          <Button asChild><Link to="/materials">Материал руу <ArrowRight /></Link></Button>
        </div>
      </Container>
    </PageShell>
  );
}
