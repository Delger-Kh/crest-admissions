import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { PageHeader, PageShell, Container, FieldError, Label, Disclaimer } from "@/components/site/ui";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Бүртгүүлэх / Нэвтрэх — AdmitPath" },
      { name: "description", content: "AdmitPath-д бүртгүүлж, элсэлтийн боломжоо тооцоолж эхлээрэй." },
      { property: "og:title", content: "Бүртгүүлэх / Нэвтрэх — AdmitPath" },
      { property: "og:description", content: "AdmitPath-д бүртгүүлж, элсэлтийн боломжоо тооцоолж эхлээрэй." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuthPage,
});

const email = z.string().trim().min(1, "Имейл хаягаа оруулна уу").email("Имейл хаяг буруу форматтай байна").max(255);
const registerSchema = z
  .object({
    name: z.string().trim().min(2, "Нэр 2-оос доошгүй тэмдэгттэй байна").max(80, "Нэр хэт урт байна"),
    email,
    password: z.string().min(8, "Нууц үг 8-аас доошгүй тэмдэгттэй байна").max(72),
    confirm: z.string(),
    agree: z.literal(true, { errorMap: () => ({ message: "Үргэлжлүүлэхийн тулд зөвшөөрөх шаардлагатай" }) }),
  })
  .refine((d) => d.password === d.confirm, { path: ["confirm"], message: "Нууц үг таарахгүй байна" });

type Errors = Partial<Record<"name" | "email" | "password" | "confirm" | "agree" | "form", string>>;
const toErrors = (e: z.ZodError): Errors => Object.fromEntries(e.issues.map((i) => [String(i.path[0]), i.message])) as Errors;

function Field({ id, label, type = "text", value, onChange, error, placeholder }: {
  id: string; label: string; type?: string; value: string; onChange: (v: string) => void; error?: string | undefined; placeholder?: string;
}) {
  return (
    <div>
      <Label htmlFor={id}>{label}</Label>
      <input id={id} type={type} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} aria-invalid={!!error} className="field-line mt-1" />
      <FieldError>{error}</FieldError>
    </div>
  );
}

function AuthPage() {
  const { state, update } = useStore();
  const navigate = useNavigate();
  const [reg, setReg] = useState({ name: "", email: "", password: "", confirm: "", agree: false });
  const [regErr, setRegErr] = useState<Errors>({});
  const [log, setLog] = useState({ email: "", password: "" });
  const [logErr, setLogErr] = useState<Errors>({});

  const register = (e: React.FormEvent) => {
    e.preventDefault();
    const r = registerSchema.safeParse(reg);
    if (!r.success) return setRegErr(toErrors(r.error));
    const em = r.data.email.toLowerCase();
    if (state.users.some((u) => u.email === em)) return setRegErr({ email: "Энэ имейлээр бүртгэл үүссэн байна" });
    update((s) => ({ ...s, users: [...s.users, { name: r.data.name, email: em, password: r.data.password }], user: { name: r.data.name, email: em } }));
    toast.success("Бүртгэл амжилттай үүслээ");
    navigate({ to: "/profile" });
  };

  const login = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Errors = {};
    const er = email.safeParse(log.email);
    if (!er.success) errs.email = er.error.issues[0]?.message ?? "Имейл буруу";
    if (!log.password) errs.password = "Нууц үгээ оруулна уу";
    if (Object.keys(errs).length) return setLogErr(errs);
    const u = state.users.find((x) => x.email === log.email.trim().toLowerCase() && x.password === log.password);
    if (!u) return setLogErr({ form: "Имейл эсвэл нууц үг буруу байна" });
    update((s) => ({ ...s, user: { name: u.name, email: u.email } }));
    toast.success(`Тавтай морил, ${u.name}`);
    navigate({ to: "/result" });
  };

  return (
    <PageShell>
      <PageHeader eyebrow="Бүртгэл" title="Бүртгүүлэх / Нэвтрэх" caption="Өгөдлөө хадгалж, үнэлгээний түүхээ хянахын тулд бүртгэл үүсгэнэ үү." />
      <Container className="pb-24">
        <div className="grid gap-4 lg:grid-cols-2">
          <form onSubmit={register} noValidate className="space-y-6 rounded-[10px] bg-mist p-8 md:p-10">
            <h2 className="text-3xl">Бүртгүүлэх</h2>
            <Field id="r-name" label="Нэр" value={reg.name} onChange={(v) => setReg({ ...reg, name: v })} error={regErr.name} placeholder="Таны нэр" />
            <Field id="r-email" label="Имейл" type="email" value={reg.email} onChange={(v) => setReg({ ...reg, email: v })} error={regErr.email} placeholder="name@example.mn" />
            <div className="grid gap-6 sm:grid-cols-2">
              <Field id="r-pass" label="Нууц үг" type="password" value={reg.password} onChange={(v) => setReg({ ...reg, password: v })} error={regErr.password} placeholder="8+ тэмдэгт" />
              <Field id="r-confirm" label="Нууц үг давтах" type="password" value={reg.confirm} onChange={(v) => setReg({ ...reg, confirm: v })} error={regErr.confirm} />
            </div>
            <div>
              <label className="flex cursor-pointer items-start gap-3 text-sm">
                <Checkbox checked={reg.agree} onCheckedChange={(v) => setReg({ ...reg, agree: v === true })} className="mt-0.5" />
                <span>Хувийн өгөгдлийн бодлого болон магадлал нь таамаглал гэдгийг зөвшөөрч байна</span>
              </label>
              <FieldError>{regErr.agree}</FieldError>
            </div>
            <Button type="submit" size="lg" className="w-full sm:w-auto">Бүртгүүлэх</Button>
          </form>

          <form onSubmit={login} noValidate className="flex flex-col gap-6 rounded-[10px] border border-fog p-8 md:p-10">
            <h2 className="text-3xl">Нэвтрэх</h2>
            <Field id="l-email" label="Имейл" type="email" value={log.email} onChange={(v) => setLog({ ...log, email: v })} error={logErr.email} placeholder="name@example.mn" />
            <Field id="l-pass" label="Нууц үг" type="password" value={log.password} onChange={(v) => setLog({ ...log, password: v })} error={logErr.password} />
            {logErr.form && <p role="alert" className="rounded-md border border-reach px-4 py-3 text-sm text-reach">{logErr.form}</p>}
            <Button type="submit" size="lg" className="w-full sm:w-auto">Нэвтрэх</Button>
            <div className="mt-auto rounded-md bg-mist p-4 text-xs text-graphite/80">
              Туршилтын бүртгэл: <span className="font-medium text-ink">demo@admitpath.mn</span> · <span className="font-medium text-ink">demo12345</span>
            </div>
            <Disclaimer />
          </form>
        </div>
      </Container>
    </PageShell>
  );
}
