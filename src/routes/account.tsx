import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { AlertTriangle } from "lucide-react";
import { Container, FieldError, Label, PageHeader, PageShell } from "@/components/site/ui";
import { Button } from "@/components/ui/button";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { initialState, useStore } from "@/lib/store";

export const Route = createFileRoute("/account")({
  head: () => ({
    meta: [
      { title: "Бүртгэл ба хувийн өгөгдөл — AdmitPath" },
      { name: "description", content: "Нэр, имейлээ засах, материал болон үнэлгээгээ тусад нь устгах, бүртгэлээ устгах." },
      { property: "og:title", content: "Бүртгэл ба хувийн өгөгдөл — AdmitPath" },
      { property: "og:description", content: "Хувийн өгөгдлөө өөрөө удирдана уу." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AccountPage,
});

const schema = z.object({
  name: z.string().trim().min(2, "Нэр 2-оос доошгүй тэмдэгттэй байна").max(80),
  email: z.string().trim().email("Имейл хаяг буруу форматтай байна").max(255),
});

function Confirm({ trigger, title, desc, action, onConfirm }: { trigger: React.ReactNode; title: string; desc: string; action: string; onConfirm: () => void }) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>{trigger}</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="font-display text-2xl uppercase">{title}</AlertDialogTitle>
          <AlertDialogDescription>{desc}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel className="rounded-full">Болих</AlertDialogCancel>
          <AlertDialogAction className="rounded-full bg-reach text-paper hover:bg-reach/90" onClick={onConfirm}>{action}</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

function AccountPage() {
  const { state, update } = useStore();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: state.user?.name ?? "", email: state.user?.email ?? "" });
  const [err, setErr] = useState<Partial<Record<"name" | "email", string>>>({});
  useEffect(() => setForm({ name: state.user?.name ?? "", email: state.user?.email ?? "" }), [state.user]);

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    const r = schema.safeParse(form);
    if (!r.success) return setErr(Object.fromEntries(r.error.issues.map((i) => [String(i.path[0]), i.message])) as Partial<Record<"name" | "email", string>>);
    setErr({});
    const old = state.user?.email;
    update((s) => ({ ...s, user: { name: r.data.name, email: r.data.email.toLowerCase() }, users: s.users.map((u) => (u.email === old ? { ...u, name: r.data.name, email: r.data.email.toLowerCase() } : u)) }));
    toast.success("Мэдээлэл хадгалагдлаа");
  };

  if (!state.user) {
    return (
      <PageShell>
        <PageHeader eyebrow="Бүртгэл" title="Бүртгэл ба хувийн өгөгдөл" />
        <Container className="pb-24">
          <div className="rounded-[10px] bg-mist p-12 text-center">
            <p className="text-sm text-muted-foreground">Бүртгэлээ удирдахын тулд нэвтэрнэ үү.</p>
            <Button asChild className="mt-6"><Link to="/auth">Нэвтрэх</Link></Button>
          </div>
        </Container>
      </PageShell>
    );
  }

  return (
    <PageShell>
      <PageHeader eyebrow="Бүртгэл" title="Бүртгэл ба хувийн өгөгдөл" caption="Өгөгдөл бүрийг тусад нь устгах боломжтой." />
      <Container className="grid gap-4 pb-24 lg:grid-cols-2">
        <form onSubmit={save} noValidate className="space-y-6 rounded-[10px] bg-mist p-8">
          <h2 className="text-2xl">Хувийн мэдээлэл</h2>
          <div>
            <Label htmlFor="a-name">Нэр</Label>
            <input id="a-name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} aria-invalid={!!err.name} className="field-line mt-1" />
            <FieldError>{err.name}</FieldError>
          </div>
          <div>
            <Label htmlFor="a-email">Имейл</Label>
            <input id="a-email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} aria-invalid={!!err.email} className="field-line mt-1" />
            <FieldError>{err.email}</FieldError>
          </div>
          <Button type="submit">Хадгалах</Button>
        </form>

        <div className="space-y-4 rounded-[10px] border border-fog p-8">
          <h2 className="text-2xl">Өгөгдөл устгах</h2>
          <div className="flex items-center justify-between gap-4 border-b border-fog py-4">
            <div><div className="font-medium">Материал</div><div className="text-xs text-muted-foreground">{state.materials.length} файл (эсээ, CV)</div></div>
            <Confirm
              trigger={<Button variant="outline" size="sm" disabled={!state.materials.length}>Материал устгах</Button>}
              title="Материал устгах уу?" desc="Бүх эсээ, CV устгагдана. Үнэлгээний түүх хэвээр үлдэнэ." action="Устгах"
              onConfirm={() => { update((s) => ({ ...s, materials: [] })); toast.success("Материал устгагдлаа"); }}
            />
          </div>
          <div className="flex items-center justify-between gap-4 py-4">
            <div><div className="font-medium">Үнэлгээ</div><div className="text-xs text-muted-foreground">{state.evaluations.length} үнэлгээний бичлэг</div></div>
            <Confirm
              trigger={<Button variant="outline" size="sm" disabled={!state.evaluations.length}>Үнэлгээ устгах</Button>}
              title="Үнэлгээ устгах уу?" desc="Үнэлгээний бүх түүх устгагдана. Профайл, материал хэвээр үлдэнэ." action="Устгах"
              onConfirm={() => { update((s) => ({ ...s, evaluations: [], outcomes: {} })); toast.success("Үнэлгээ устгагдлаа"); }}
            />
          </div>
        </div>

        <div className="rounded-[10px] border border-reach p-8 lg:col-span-2">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="flex items-start gap-4">
              <AlertTriangle className="mt-1 h-5 w-5 shrink-0 text-reach" />
              <div>
                <h2 className="text-2xl">Аюултай бүс</h2>
                <p className="mt-2 text-sm text-graphite/80">Профайл, хичээлээс гадуурх үйл ажиллагаа, материал, үнэлгээ бүгд бүрмөсөн устгагдана.</p>
              </div>
            </div>
            <Confirm
              trigger={<Button variant="destructive">Бүртгэлээ бүрмөсөн устгах</Button>}
              title="Бүртгэлээ бүрмөсөн устгах уу?" desc="Энэ үйлдлийг буцаах боломжгүй." action="Бүрмөсөн устгах"
              onConfirm={() => {
                const email = state.user?.email;
                const fresh = initialState();
                update((s) => ({
                  ...fresh,
                  users: s.users.filter((u) => u.email !== email),
                  profile: { ...fresh.profile, subjects: [], sat: null, act: null, toefl: null, ielts: null, duolingo: null },
                  activities: [], materials: [], evaluations: [], selectedUnis: [],
                }));
                toast.success("Бүртгэл устгагдлаа");
                navigate({ to: "/" });
              }}
            />
          </div>
        </div>
      </Container>
    </PageShell>
  );
}
