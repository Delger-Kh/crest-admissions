import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { Logo } from "./Nav";

export function Footer() {
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setMsg("Зөв имейл хаяг оруулна уу");
    setMsg("Баярлалаа! Шинэчлэлийг имейлээр илгээнэ.");
    setEmail("");
  };
  const col = "flex flex-col gap-2.5 text-sm text-on-dark-muted";
  const lnk = "transition-colors hover:text-on-dark";
  return (
    <footer className="bg-ink text-on-dark">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 md:grid-cols-2 md:px-8 lg:grid-cols-4">
        <div className="space-y-4">
          <Logo inverted />
          <p className="max-w-xs text-sm text-on-dark-muted">
            Монгол сурагчдад АНУ-ын бакалаврын элсэлтийн боломжоо урьдчилан тооцоолж, сайжруулах зөвлөмж авахад тусална.
          </p>
        </div>
        <div>
          <div className="eyebrow mb-4">Систем</div>
          <div className={col}>
            <Link to="/profile" className={lnk}>Профайл</Link>
            <Link to="/activities" className={lnk}>Хичээлээс гадуурх үйл ажиллагаа</Link>
            <Link to="/materials" className={lnk}>Материал</Link>
            <Link to="/universities" className={lnk}>Их сургуулиуд</Link>
          </div>
        </div>
        <div>
          <div className="eyebrow mb-4">Үр дүн</div>
          <div className={col}>
            <Link to="/result" className={lnk}>Үнэлгээний үр дүн</Link>
            <Link to="/recommendations" className={lnk}>Зөвлөмж</Link>
            <Link to="/history" className={lnk}>Үнэлгээний түүх</Link>
            <Link to="/account" className={lnk}>Бүртгэл ба хувийн өгөгдөл</Link>
            <Link to="/admin" className={lnk}>Админ самбар</Link>
          </div>
        </div>
        <div>
          <div className="eyebrow mb-4">Мэдээлэл авах</div>
          <form onSubmit={submit} className="flex items-center gap-2 border-b border-hairline pb-2 focus-within:border-paper">
            <input
              value={email}
              onChange={(e) => { setEmail(e.target.value); setMsg(null); }}
              placeholder="Имейл хаяг"
              aria-label="Имейл хаяг"
              className="w-full bg-transparent py-1 text-sm text-on-dark outline-none placeholder:text-on-dark-muted"
            />
            <button aria-label="Имейл илгээх" className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-paper text-ink transition-opacity hover:opacity-80">
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
          {msg && <p className="mt-2 text-xs text-on-dark-muted">{msg}</p>}
        </div>
      </div>
      <div className="border-t border-graphite">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 py-6 text-xs text-on-dark-muted md:flex-row md:justify-between md:px-8">
          <span>© 2026 AdmitPath · Дипломын ажлын прототип</span>
          <span>Магадлал нь таамаглал бөгөөд элсэлтийн баталгаа биш.</span>
        </div>
      </div>
    </footer>
  );
}
