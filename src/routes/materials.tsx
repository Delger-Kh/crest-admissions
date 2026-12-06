import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, ClipboardPaste, FileUp, ShieldAlert, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { Container, FieldError, PageHeader, PageShell } from "@/components/site/ui";
import { Button } from "@/components/ui/button";
import { countWords, formatDate, uid, useStore } from "@/lib/store";
import type { Material, MaterialKind } from "@/lib/types";

export const Route = createFileRoute("/materials")({
  head: () => ({
    meta: [
      { title: "Материал — AdmitPath" },
      { name: "description", content: "Үндсэн эсээ, нэмэлт эсээ болон CV-гээ PDF, DOCX эсвэл текстээр байршуулна уу." },
      { property: "og:title", content: "Материал — AdmitPath" },
      { property: "og:description", content: "Эсээ, CV-гээ байршуулна уу." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: MaterialsPage,
});

export const KIND_LABEL: Record<MaterialKind, string> = {
  main: "Үндсэн эсээ",
  whyus: "Нэмэлт эсээ (Why us)",
  cv: "CV",
};
const LIMIT = 650;
const MAX_BYTES = 5 * 1024 * 1024;
const FILE_ERROR = "Зөвхөн PDF, DOCX файл (5MB хүртэл)";

function isAllowed(f: File) {
  const ext = f.name.toLowerCase().split(".").pop();
  return (ext === "pdf" || ext === "docx") && f.size <= MAX_BYTES;
}

function UploadZone({ kind }: { kind: MaterialKind }) {
  const { update } = useStore();
  const [over, setOver] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [paste, setPaste] = useState(false);
  const [text, setText] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const words = countWords(text);

  const add = (m: Omit<Material, "id" | "status" | "uploadedAt" | "kind">) => {
    const id = uid();
    update((s) => ({
      ...s,
      materials: [...s.materials.filter((x) => x.kind !== kind), { ...m, id, kind, status: "processing", uploadedAt: new Date().toISOString().slice(0, 10) }],
    }));
    toast.success(`${KIND_LABEL[kind]} нэмэгдлээ`);
  };

  const onFiles = (files: FileList | null) => {
    const f = files?.[0];
    if (!f) return;
    if (!isAllowed(f)) return setError(FILE_ERROR);
    setError(null);
    // Prototype: text extraction is simulated — estimate words from file size.
    const est = Math.max(120, Math.min(900, Math.round(f.size / 40)));
    add({ source: "file", fileName: f.name, words: kind === "cv" ? 0 : est });
  };

  return (
    <div className="flex flex-col rounded-[10px] bg-mist p-6">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-xl">{KIND_LABEL[kind]}</h3>
        {kind !== "cv" && <span className="text-xs text-muted-foreground">{kind === "main" ? `${LIMIT} үг хүртэл` : "250–400 үг"}</span>}
      </div>
      {!paste ? (
        <button
          onDragOver={(e) => { e.preventDefault(); setOver(true); }}
          onDragLeave={() => setOver(false)}
          onDrop={(e) => { e.preventDefault(); setOver(false); onFiles(e.dataTransfer.files); }}
          onClick={() => input.current?.click()}
          className={`flex min-h-[180px] flex-1 flex-col items-center justify-center gap-3 rounded-md border border-dashed p-6 text-center transition-colors ${over ? "border-ink bg-paper" : "border-ash hover:border-ink"}`}
        >
          <Upload className="h-6 w-6" strokeWidth={1.5} />
          <span className="text-sm font-medium">Файлаа энд чирж оруулах эсвэл дарж сонгох</span>
          <span className="text-xs text-muted-foreground">PDF, DOCX · 5MB хүртэл</span>
          <input ref={input} type="file" accept=".pdf,.docx" className="hidden" onChange={(e) => { onFiles(e.target.files); e.target.value = ""; }} />
        </button>
      ) : (
        <div className="flex flex-1 flex-col">
          <textarea value={text} onChange={(e) => setText(e.target.value)} rows={7} placeholder="Текстээ энд буулгана уу…" className="w-full flex-1 resize-none rounded-md border border-fog bg-paper p-3 text-sm outline-none focus:border-ink" />
          <div className="mt-2 flex items-center justify-between text-xs">
            <span className={kind === "main" && words > LIMIT ? "font-semibold text-reach" : "text-muted-foreground"}>
              {words}{kind === "main" ? ` / ${LIMIT}` : ""} үг
            </span>
            <Button size="sm" disabled={!text.trim() || (kind === "main" && words > LIMIT)} onClick={() => { add({ source: "text", text, words }); setText(""); setPaste(false); }}>Хадгалах</Button>
          </div>
          {kind === "main" && (
            <div className="mt-2 h-1 rounded-full bg-fog">
              <div className={`h-full rounded-full ${words > LIMIT ? "bg-reach" : "bg-ink"}`} style={{ width: `${Math.min(100, (words / LIMIT) * 100)}%` }} />
            </div>
          )}
        </div>
      )}
      <FieldError>{error}</FieldError>
      <button onClick={() => { setPaste((v) => !v); setError(null); }} className="mt-4 inline-flex items-center gap-2 self-start text-xs underline underline-offset-4">
        {paste ? <><FileUp className="h-3.5 w-3.5" /> Файл байршуулах</> : <><ClipboardPaste className="h-3.5 w-3.5" /> Эсвэл текст буулгах</>}
      </button>
    </div>
  );
}

function MaterialsPage() {
  const { state, update } = useStore();
  const mats = state.materials;

  // Simulate processing → ready
  useEffect(() => {
    if (!mats.some((m) => m.status === "processing")) return;
    const t = setTimeout(() => update((s) => ({ ...s, materials: s.materials.map((m) => ({ ...m, status: "ready" as const })) })), 1500);
    return () => clearTimeout(t);
  }, [mats, update]);

  const main = mats.find((m) => m.kind === "main");

  return (
    <PageShell>
      <PageHeader eyebrow="Материал" title="Эсээ ба CV" caption="Төрөл бүрт нэг файл. Шинээр байршуулбал өмнөхийг солино." />
      <Container className="pb-24">
        <div className="mb-8 flex items-start gap-3 rounded-[10px] border border-ink p-5 text-sm">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
          Нэр, имейл, утасны дугаарыг үнэлгээнд илгээхээс өмнө хасна
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          {(["main", "whyus", "cv"] as MaterialKind[]).map((k) => <UploadZone key={k} kind={k} />)}
        </div>

        {main && (
          <div className="mt-8 rounded-[10px] bg-ink p-6 text-paper md:p-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <div className="eyebrow text-on-dark-muted">Үндсэн эсээний үгийн тоо</div>
                <div className="font-display text-5xl font-bold">{main.words} <span className="text-on-dark-muted">/ {LIMIT}</span></div>
              </div>
              <span className="text-sm text-on-dark-muted">{main.words <= LIMIT ? `${LIMIT - main.words} үг үлдсэн` : `${main.words - LIMIT} үгээр хэтэрсэн`}</span>
            </div>
            <div className="mt-5 h-1 rounded-full bg-graphite">
              <div className={`h-full rounded-full ${main.words > LIMIT ? "bg-reach" : "bg-paper"}`} style={{ width: `${Math.min(100, (main.words / LIMIT) * 100)}%` }} />
            </div>
          </div>
        )}

        <section className="mt-16">
          <div className="mb-6 flex items-end justify-between">
            <h2 className="text-3xl">Байршуулсан материал</h2>
            <span className="text-sm text-muted-foreground">{mats.length} файл</span>
          </div>
          {mats.length === 0 ? (
            <div className="rounded-[10px] border border-dashed border-ash p-12 text-center text-sm text-muted-foreground">Одоогоор материал байршуулаагүй байна.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] text-sm">
                <thead>
                  <tr className="border-b border-ink text-left text-xs text-muted-foreground">
                    <th className="py-3 font-medium">Төрөл</th><th className="font-medium">Эх сурвалж</th><th className="font-medium">Үгийн тоо</th><th className="font-medium">Төлөв</th><th className="font-medium">Огноо</th><th />
                  </tr>
                </thead>
                <tbody>
                  {mats.map((m) => (
                    <tr key={m.id} className="border-b border-fog">
                      <td className="py-4 font-medium">{KIND_LABEL[m.kind]}</td>
                      <td className="text-muted-foreground">{m.source === "file" ? m.fileName : "Буулгасан текст"}</td>
                      <td>{m.kind === "cv" ? "—" : `${m.source === "file" ? "≈ " : ""}${m.words}`}</td>
                      <td>
                        <span className="inline-flex items-center gap-2">
                          <span className={`h-1.5 w-1.5 rounded-full ${m.status === "ready" ? "bg-ink" : "animate-pulse bg-ash"}`} />
                          {m.status === "ready" ? "Бэлэн" : "Боловсруулж байна…"}
                        </span>
                      </td>
                      <td className="text-muted-foreground">{formatDate(m.uploadedAt)}</td>
                      <td className="text-right">
                        <button onClick={() => update((s) => ({ ...s, materials: s.materials.filter((x) => x.id !== m.id) }))} className="grid h-8 w-8 place-items-center rounded-full hover:bg-mist" aria-label="Устгах"><Trash2 className="h-4 w-4" /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <div className="mt-10 flex justify-end">
          <Button asChild><Link to="/universities">Сургууль сонгох <ArrowRight /></Link></Button>
        </div>
      </Container>
    </PageShell>
  );
}
