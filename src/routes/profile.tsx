import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowLeft, ArrowRight, Check, Plus, Trash2 } from "lucide-react";
import { Container, FieldError, Label, PageHeader, PageShell } from "@/components/site/ui";
import { Autosave } from "@/components/site/Autosave";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useStore, uid } from "@/lib/store";
import { computeGpa, convertScore, scaleMax } from "@/lib/probability";
import { parseNum, rangeError, scoreError, type RangeKey } from "@/lib/validation";
import { getUniversity } from "@/lib/mock-data";
import type { Profile } from "@/lib/types";

export const Route = createFileRoute("/profile")({
  head: () => ({
    meta: [
      { title: "Профайл — AdmitPath" },
      { name: "description", content: "Сургуулийн дүн, тест, англи хэлний оноо, санхүүгийн мэдээллээ оруулж 4.0 голч дүнгээ шууд харна уу." },
      { property: "og:title", content: "Профайл — AdmitPath" },
      { property: "og:description", content: "Сургуулийн дүн, тест, англи хэлний оноогоо оруулна уу." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ProfilePage,
});

const STEPS = ["Сургуулийн дүн", "Тест ба англи хэл", "Санхүү", "Шалгах"];

const SCALE_LABEL: Record<Profile["scale"], string> = {
  "100": "100 онооны (анхдагч: ШУТИС)",
  "5": "5 онооны",
  custom: "Өөрийн хуваарь",
};

function NumField({ id, label, value, onChange, error, hint, disabled, step }: {
  id: string; label: string; value: number | null; onChange: (v: number | null) => void; error?: string | undefined; hint?: string; disabled?: boolean; step?: string;
}) {
  return (
    <div className={disabled ? "opacity-40" : ""}>
      <Label htmlFor={id}>{label}</Label>
      <input
        id={id} type="number" inputMode="decimal" step={step} disabled={disabled}
        value={value ?? ""} onChange={(e) => onChange(parseNum(e.target.value))}
        aria-invalid={!!error} className="field-line mt-1" placeholder="—"
      />
      {error ? <FieldError>{error}</FieldError> : hint && <p className="mt-1.5 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

function ProfilePage() {
  const { state, update } = useStore();
  const [step, setStep] = useState(0);
  const p = state.profile;
  const set = (patch: Partial<Profile>) => update((s) => ({ ...s, profile: { ...s.profile, ...patch } }));
  const gpa = computeGpa(p);
  const max = scaleMax(p.scale, p.customMax);
  const err = (k: RangeKey) => rangeError(k, p[k]);

  const setSubject = (id: string, patch: Partial<Profile["subjects"][number]>) =>
    set({ subjects: p.subjects.map((s) => (s.id === id ? { ...s, ...patch } : s)) });

  return (
    <PageShell>
      <PageHeader eyebrow="Профайл" title="Миний профайл" caption="Оруулсан мэдээлэл автоматаар ноорог болж хадгалагдана." />
      <Container className="pb-24">
        {/* Progress */}
        <div className="mb-10 flex items-center justify-between gap-4">
          <ol className="grid flex-1 grid-cols-4 gap-2">
            {STEPS.map((s, i) => (
              <li key={s}>
                <button onClick={() => setStep(i)} className="group w-full text-left" aria-current={i === step ? "step" : undefined}>
                  <span className={`block h-1 rounded-full transition-colors ${i <= step ? "bg-ink" : "bg-fog"}`} />
                  <span className={`mt-3 hidden text-xs sm:block ${i === step ? "font-semibold text-ink" : "text-muted-foreground"}`}>
                    {String(i + 1).padStart(2, "0")} · {s}
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </div>
        <div className="mb-6 flex items-center justify-between sm:hidden">
          <span className="text-sm font-semibold">{String(step + 1).padStart(2, "0")} · {STEPS[step]}</span>
        </div>
        <div className="mb-8 flex justify-end"><Autosave watch={p} /></div>

        {step === 0 && (
          <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
            <div className="rounded-[10px] bg-mist p-6 md:p-10">
              <div className="grid gap-6 sm:grid-cols-2">
                <div>
                  <Label htmlFor="scale">Дүнгийн хуваарь</Label>
                  <select id="scale" value={p.scale} onChange={(e) => set({ scale: e.target.value as Profile["scale"] })} className="field-line mt-1 cursor-pointer">
                    {(Object.keys(SCALE_LABEL) as Profile["scale"][]).map((k) => <option key={k} value={k}>{SCALE_LABEL[k]}</option>)}
                  </select>
                </div>
                {p.scale === "custom" && (
                  <NumField id="cmax" label="Хамгийн их оноо" value={p.customMax} onChange={(v) => set({ customMax: v ?? 100 })} hint="Жишээ нь: 10, 20, 100" />
                )}
              </div>

              <div className="mt-10">
                <div className="hidden grid-cols-[1fr_110px_90px_120px_36px] gap-4 border-b border-fog pb-2 text-xs text-muted-foreground md:grid">
                  <span>Хичээл</span><span>Оноо (0–{max})</span><span>Кредит</span><span>Хөрвүүлсэн</span><span />
                </div>
                {p.subjects.map((s) => {
                  const e = scoreError(s.score, p);
                  const conv = s.score != null && !e ? convertScore(s.score, p.scale, p.customMax) : null;
                  return (
                    <div key={s.id} className="grid grid-cols-2 items-start gap-4 border-b border-fog py-3 md:grid-cols-[1fr_110px_90px_120px_36px]">
                      <input aria-label="Хичээлийн нэр" value={s.name} onChange={(ev) => setSubject(s.id, { name: ev.target.value })} placeholder="Хичээлийн нэр" className="field-line col-span-2 md:col-span-1" />
                      <div>
                        <input aria-label="Оноо" type="number" value={s.score ?? ""} onChange={(ev) => setSubject(s.id, { score: parseNum(ev.target.value) })} aria-invalid={!!e} className="field-line" placeholder="Оноо" />
                        <FieldError>{e}</FieldError>
                      </div>
                      <input aria-label="Кредит" type="number" min={1} value={s.credit ?? ""} onChange={(ev) => setSubject(s.id, { credit: parseNum(ev.target.value) })} className="field-line" placeholder="Кредит" />
                      <div className="py-2 text-sm">
                        {conv ? (<><span className="text-muted-foreground">{s.score} →</span> <span className="font-semibold">{conv.letter} · {conv.points.toFixed(1)}</span></>) : <span className="text-muted-foreground">—</span>}
                      </div>
                      <button onClick={() => set({ subjects: p.subjects.filter((x) => x.id !== s.id) })} className="grid h-9 w-9 place-items-center justify-self-end rounded-full text-muted-foreground hover:bg-fog hover:text-ink" aria-label="Хичээл устгах">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  );
                })}
                <Button variant="outline" size="sm" className="mt-6" onClick={() => set({ subjects: [...p.subjects, { id: uid(), name: "", score: null, credit: 1 }] })}>
                  <Plus /> Хичээл нэмэх
                </Button>
              </div>
            </div>
            <aside className="h-fit rounded-[10px] bg-ink p-8 text-paper lg:sticky lg:top-6">
              <div className="eyebrow text-on-dark-muted">Шууд хөрвүүлэлт</div>
              <div className="mt-4 text-sm text-on-dark-muted">Голч дүн (4.0):</div>
              <div className="font-display text-7xl font-bold">{gpa != null ? gpa.toFixed(2) : "—"}</div>
              <div className="mt-6 space-y-1.5 border-t border-hairline pt-4 text-xs text-on-dark-muted">
                <div className="mb-2">Анхны оноо ({SCALE_LABEL[p.scale].split(" (")[0]}):</div>
                {p.subjects.filter((s) => s.score != null).map((s) => (
                  <div key={s.id} className="flex justify-between"><span>{s.name || "Нэргүй"}</span><span className="text-on-dark">{s.score} · {s.credit ?? 0} кр</span></div>
                ))}
              </div>
            </aside>
          </div>
        )}

        {step === 1 && (
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="rounded-[10px] bg-mist p-6 md:p-10">
              <h2 className="text-2xl">Стандарт тест</h2>
              <p className="mt-2 text-sm text-muted-foreground">Заавал биш. Илгээхгүй бол test-optional сургуульд зөвхөн англи хэлний оноог тооцно.</p>
              <label className="mt-8 flex cursor-pointer items-center justify-between gap-4 rounded-md border border-fog bg-paper px-4 py-3">
                <span className="text-sm">Тест илгээхгүй (test-optional)</span>
                <Switch checked={p.testOptional} onCheckedChange={(v) => set({ testOptional: v })} />
              </label>
              <div className="mt-8 grid gap-6 sm:grid-cols-2">
                <NumField id="sat" label="SAT (400–1600)" value={p.sat} onChange={(v) => set({ sat: v })} error={err("sat")} disabled={p.testOptional} />
                <NumField id="act" label="ACT (1–36)" value={p.act} onChange={(v) => set({ act: v })} error={err("act")} disabled={p.testOptional} />
              </div>
            </div>
            <div className="rounded-[10px] bg-mist p-6 md:p-10">
              <h2 className="text-2xl">Англи хэл</h2>
              <p className="mt-2 text-sm text-muted-foreground">Аль нэгийг нь оруулна. Хамгийн өндөр хувийг тооцоонд ашиглана.</p>
              <div className="mt-8 grid gap-6 sm:grid-cols-3">
                <NumField id="toefl" label="TOEFL (0–120)" value={p.toefl} onChange={(v) => set({ toefl: v })} error={err("toefl")} />
                <NumField id="ielts" label="IELTS (0–9)" step="0.5" value={p.ielts} onChange={(v) => set({ ielts: v })} error={err("ielts")} />
                <NumField id="duo" label="Duolingo (10–160)" value={p.duolingo} onChange={(v) => set({ duolingo: v })} error={err("duolingo")} />
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="max-w-3xl rounded-[10px] bg-mist p-6 md:p-10">
            <h2 className="text-2xl">Санхүү</h2>
            <label className="mt-8 flex cursor-pointer items-center justify-between gap-4 rounded-md border border-fog bg-paper px-4 py-4">
              <span className="text-sm font-medium">Санхүүгийн тусламж хэрэгтэй юу?</span>
              <Switch checked={p.needAid} onCheckedChange={(v) => set({ needAid: v })} />
            </label>
            <p className="mt-6 text-sm leading-relaxed text-graphite/80">
              need-blind сургууль тусламж хүссэн эсэхийг элсэлтийн шийдвэрт харгалздаггүй. need-aware сургуульд олон улсын оюутан тусламж хүсэх нь боломжид нөлөөлж болно.
            </p>
            {p.needAid && (
              <ul className="mt-6 space-y-2 text-sm">
                {state.selectedUnis.map((id) => getUniversity(id)).filter(Boolean).map((u) => (
                  <li key={u!.id} className="flex justify-between border-b border-fog py-2"><span>{u!.name}</span><span className="text-muted-foreground">{u!.aidPolicy}</span></li>
                ))}
              </ul>
            )}
          </div>
        )}

        {step === 3 && <Review />}

        <div className="mt-10 flex justify-between">
          <Button variant="outline" onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0}><ArrowLeft /> Өмнөх</Button>
          {step < 3 ? (
            <Button onClick={() => setStep((s) => s + 1)}>Дараах <ArrowRight /></Button>
          ) : (
            <Button asChild><Link to="/universities">Сургууль сонгох <ArrowRight /></Link></Button>
          )}
        </div>
      </Container>
    </PageShell>
  );
}

function Review() {
  const { state } = useStore();
  const p = state.profile;
  const gpa = computeGpa(p);
  const rows: [string, string, boolean][] = [
    ["Голч дүн (4.0)", gpa != null ? gpa.toFixed(2) : "Оруулаагүй", gpa != null],
    ["SAT / ACT", p.testOptional ? "Тест илгээхгүй (test-optional)" : [p.sat && `SAT ${p.sat}`, p.act && `ACT ${p.act}`].filter(Boolean).join(" · ") || "Оруулаагүй", true],
    ["Англи хэл", [p.toefl != null && `TOEFL ${p.toefl}`, p.ielts != null && `IELTS ${p.ielts}`, p.duolingo != null && `Duolingo ${p.duolingo}`].filter(Boolean).join(" · ") || "Оруулаагүй", p.toefl != null || p.ielts != null || p.duolingo != null],
    ["Санхүүгийн тусламж", p.needAid ? "Хэрэгтэй" : "Хэрэггүй", true],
    ["Хичээлээс гадуурх үйл ажиллагаа", `${state.activities.length} / 10`, state.activities.length > 0],
    ["Үндсэн эсээ", state.materials.some((m) => m.kind === "main") ? "Байршуулсан" : "Байршуулаагүй", state.materials.some((m) => m.kind === "main")],
  ];
  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
      <div className="rounded-[10px] bg-mist p-6 md:p-10">
        <h2 className="text-2xl">Шалгах</h2>
        <dl className="mt-6">
          {rows.map(([k, v, ok]) => (
            <div key={k} className="flex items-center justify-between gap-4 border-b border-fog py-4 text-sm">
              <dt className="text-muted-foreground">{k}</dt>
              <dd className="flex items-center gap-2 text-right font-medium">
                {v}
                <span className={`grid h-5 w-5 place-items-center rounded-full ${ok ? "bg-ink text-paper" : "border border-ash"}`}>{ok && <Check className="h-3 w-3" />}</span>
              </dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="flex flex-col gap-3">
        <Link to="/activities" className="rounded-[10px] border border-fog p-6 transition-colors hover:bg-ink hover:text-paper">
          <div className="font-display text-lg font-bold uppercase">Хичээлээс гадуурх үйл ажиллагаа</div>
          <div className="mt-1 text-xs opacity-60">Засах, дараалал өөрчлөх →</div>
        </Link>
        <Link to="/materials" className="rounded-[10px] border border-fog p-6 transition-colors hover:bg-ink hover:text-paper">
          <div className="font-display text-lg font-bold uppercase">Материал</div>
          <div className="mt-1 text-xs opacity-60">Эсээ, CV байршуулах →</div>
        </Link>
      </div>
    </div>
  );
}
