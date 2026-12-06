import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import {
  ArrowRight, BarChart3, ClipboardList, Database, FileText, LineChart, MessageSquareText, ShieldCheck, SlidersHorizontal, TrendingUp, UserRound,
} from "lucide-react";
import { Nav } from "@/components/site/Nav";
import { Footer } from "@/components/site/Footer";
import { Container, Disclaimer, LevelBadge, SectionTitle } from "@/components/site/ui";
import { Button } from "@/components/ui/button";

const HERO_IMG = "https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=2000&q=80";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "AdmitPath — Элсэх боломжоо өргөдлөөс өмнө мэд" },
      { name: "description", content: "АНУ-ын бакалаврын элсэлтийн боломжоо муж хэлбэрээр тооцоолж, тайлбартай зөвлөмж аваарай. Монгол сурагчдад зориулсан." },
      { property: "og:title", content: "AdmitPath — Элсэх боломжоо өргөдлөөс өмнө мэд" },
      { property: "og:description", content: "АНУ-ын бакалаврын элсэлтийн боломжоо тооцоолж, зөвлөмж аваарай." },
      { property: "og:type", content: "website" },
      { property: "og:image", content: HERO_IMG },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: HERO_IMG },
    ],
  }),
  component: Home,
});

const HERO_CARDS = [
  { n: "01", title: "Профайл бөглө", caption: "Дүн, тест, англи хэл", icon: UserRound, to: "/profile" },
  { n: "02", title: "Эсээ байршуул", caption: "PDF, DOCX эсвэл текст", icon: FileText, to: "/materials" },
  { n: "03", title: "Боломж ба зөвлөмж ав", caption: "Сургууль бүрээр муж", icon: BarChart3, to: "/result" },
  { n: "04", title: "Ахицаа хянах", caption: "Үнэлгээний түүх", icon: TrendingUp, to: "/history" },
] as const;

const STEPS = [
  { n: "01", title: "Мэдээллээ оруул", text: "Сургуулийн дүнгээ 100 онооны хуваарьтай оруулахад 4.0 голч руу автоматаар хөрвүүлнэ. SAT/ACT, TOEFL, IELTS эсвэл Duolingo оноо, хичээлээс гадуурх үйл ажиллагаагаа нэмнэ." },
  { n: "02", title: "Сургуулиа сонго", text: "Их сургууль бүрийн элсэлтийн хувь, SAT 25–75 муж, голч дүнгийн тархалт болон хүчин зүйлсийн ач холбогдлыг Common Data Set-ээс авна." },
  { n: "03", title: "Муж ба зөвлөмж ав", text: "Нэг тоо биш, боломжийн муж харуулна. what-if шинжилгээ ямар өөрчлөлт хамгийн их нөлөөтэйг тоогоор, эсээний засварыг жишээтэй тайлбарлана." },
];

const WHY = [
  { icon: Database, title: "Албан ёсны статистик (Common Data Set)", text: "Сургууль бүрийн нийтэлсэн элсэлтийн тоо баримт дээр суурилна." },
  { icon: SlidersHorizontal, title: "Нэг тоо биш, муж", text: "Тодорхой бус байдлыг нууж хадгалахгүй — доод ба дээд хязгаарыг харуулна." },
  { icon: MessageSquareText, title: "Тайлбартай зөвлөмж", text: "Ямар хүчин зүйл хэдэн хувиар нөлөөлж байгааг ойлгомжтой тайлбарлана." },
  { icon: ShieldCheck, title: "Хувийн өгөгдлөө өөрөө удирдана", text: "Материал, үнэлгээгээ хүссэн үедээ тусад нь устгах боломжтой." },
];

function Home() {
  const [active, setActive] = useState(0);
  return (
    <div className="bg-paper">
      {/* HERO */}
      <section className="relative isolate overflow-visible">
        <div className="relative h-[640px] overflow-hidden bg-ink md:h-[720px]">
          <img src={HERO_IMG} alt="Их сургуулийн байр" className="photo-mono absolute inset-0 h-full w-full object-cover opacity-60" />
          <div className="absolute inset-0 bg-ink/50" />
          <Nav overlay />
          <Container className="relative z-10 flex h-full flex-col justify-center pb-24 pt-16 text-paper">
            <div className="eyebrow mb-6 text-on-dark-muted animate-rise">АНУ-ын бакалаврын элсэлт · Монгол сурагчдад</div>
            <h1 className="display-hero max-w-5xl animate-rise">Элсэх боломжоо өргөдлөөс өмнө мэд</h1>
            <div className="mt-10 flex flex-wrap gap-3 animate-rise">
              <Button asChild size="lg" variant="light"><Link to="/auth">Үнэгүй эхлэх <ArrowRight /></Link></Button>
              <Button asChild size="lg" variant="outline-light"><Link to="/universities">Их сургууль үзэх</Link></Button>
            </div>
          </Container>
        </div>
        <Container className="relative z-20 -mt-20">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {HERO_CARDS.map((c, i) => {
              const on = active === i;
              const Icon = c.icon;
              return (
                <Link
                  key={c.n}
                  to={c.to}
                  onMouseEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                  className={`group flex items-start gap-4 rounded-[10px] p-6 shadow-float transition-colors duration-300 ${on ? "bg-ink text-paper" : "bg-paper text-ink"}`}
                >
                  <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-full border ${on ? "border-hairline" : "border-fog"}`}>
                    <Icon className="h-5 w-5" strokeWidth={1.5} />
                  </span>
                  <span>
                    <span className={`block text-xs ${on ? "text-on-dark-muted" : "text-muted-foreground"}`}>{c.n}</span>
                    <span className="mt-1 block font-display text-lg font-bold uppercase leading-tight">{c.title}</span>
                    <span className={`mt-1 block text-xs ${on ? "text-on-dark-muted" : "text-muted-foreground"}`}>{c.caption}</span>
                  </span>
                </Link>
              );
            })}
          </div>
        </Container>
      </section>

      {/* HOW IT WORKS */}
      <section className="py-24 md:py-32">
        <Container>
          <SectionTitle title="Хэрхэн ажилладаг вэ" caption="Гурван алхмаар сургууль бүрт элсэх боломжоо тооцоол." />
          <div className="grid gap-4 md:grid-cols-3">
            {STEPS.map((s) => (
              <div key={s.n} className="flex min-h-[260px] flex-col justify-between rounded-[10px] bg-mist p-8">
                <span className="font-display text-5xl font-bold text-fog">{s.n}</span>
                <div>
                  <h3 className="text-2xl">{s.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-graphite/80">{s.text}</p>
                </div>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* SAMPLE RESULT */}
      <section className="bg-mist py-24 md:py-32">
        <Container className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <SectionTitle title="Жишээ үр дүн" />
            <p className="max-w-md text-sm leading-relaxed text-graphite/80">
              Үр дүн нь сургуулийн ерөнхий элсэлтийн хувьтай харьцуулсан боломжийн муж, түвшин, хүчин зүйл бүрийн үнэлгээ болон хамгийн их нөлөөтэй алхмуудаас бүрдэнэ.
            </p>
            <Button asChild className="mt-8"><Link to="/result">Өөрийн үр дүнг харах <ArrowRight /></Link></Button>
          </div>
          <div className="rounded-[10px] bg-paper p-8 md:p-10">
            <div className="eyebrow">Жишээ үр дүн</div>
            <div className="mt-2 font-display text-2xl font-bold uppercase">Northfield University</div>
            <div className="mt-8 flex flex-wrap items-end justify-between gap-4">
              <span className="font-display text-7xl font-bold leading-none md:text-8xl">22–38%</span>
              <LevelBadge levels={["reach"]} />
            </div>
            <div className="relative mt-8 h-2 rounded-full bg-mist">
              <div className="absolute inset-y-0 rounded-full bg-ink" style={{ left: "22%", width: "16%" }} />
              <div className="absolute -top-1.5 h-5 w-0.5 bg-ash" style={{ left: "4%" }} />
            </div>
            <div className="mt-2 flex justify-between text-xs text-muted-foreground"><span>0%</span><span>Ерөнхий элсэлт 4%</span><span>100%</span></div>
            <div className="mt-8 grid grid-cols-2 gap-3 text-sm">
              {[["Сургуулийн дүн", "Сайн"], ["Тест ба англи хэл", "Дунд"], ["Хичээлээс гадуурх үйл ажиллагаа", "Сайн"], ["Эсээ", "Сайжруулах"]].map(([k, v]) => (
                <div key={k} className="rounded-md border border-mist p-3">
                  <div className="text-xs text-muted-foreground">{k}</div>
                  <div className="mt-1 font-medium">{v}</div>
                </div>
              ))}
            </div>
            <div className="mt-6"><Disclaimer /></div>
          </div>
        </Container>
      </section>

      {/* WHY */}
      <section className="bg-graphite py-24 text-on-dark md:py-32">
        <Container>
          <SectionTitle dark title="Яагаад AdmitPath" caption="Ил тод аргачлал, хариуцлагатай тайлбар, таны хяналтан дахь өгөгдөл." />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {WHY.map((w) => (
              <div key={w.title} className="group rounded-[10px] border border-hairline p-7 transition-colors hover:border-paper">
                <w.icon className="h-7 w-7" strokeWidth={1.25} />
                <h3 className="mt-10 text-xl leading-tight">{w.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-on-dark-muted">{w.text}</p>
              </div>
            ))}
          </div>
          <div className="mt-16 flex flex-col items-start justify-between gap-6 border-t border-hairline pt-10 md:flex-row md:items-center">
            <Disclaimer dark />
            <div className="flex gap-3">
              <Button asChild variant="light"><Link to="/profile"><ClipboardList /> Профайл бөглөх</Link></Button>
              <Button asChild variant="outline-light"><Link to="/history"><LineChart /> Түүх</Link></Button>
            </div>
          </div>
        </Container>
      </section>

      <Footer />
    </div>
  );
}
