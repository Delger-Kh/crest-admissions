import { Link } from "@tanstack/react-router";
import { AlertCircle, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { pct } from "@/lib/probability";

export function Gauge({ pmin, pmax, p0 }: { pmin: number; pmax: number; p0: number }) {
  return (
    <div>
      <div className="relative h-3 rounded-full bg-fog">
        <div className="absolute inset-y-0 w-px bg-ash" style={{ left: "35%" }} />
        <div className="absolute inset-y-0 w-px bg-ash" style={{ left: "65%" }} />
        <div className="absolute inset-y-0 rounded-full bg-ink transition-all duration-700" style={{ left: `${pct(pmin)}%`, width: `${Math.max(1, pct(pmax) - pct(pmin))}%` }} />
        <div className="absolute -top-2 flex -translate-x-1/2 flex-col items-center" style={{ left: `${Math.max(1, p0 * 100)}%` }}>
          <div className="h-7 w-0.5 bg-ash" />
        </div>
      </div>
      <div className="relative mt-3 h-8 text-[11px] text-muted-foreground">
        <span className="absolute left-0">0%</span>
        <span className="absolute -translate-x-1/2" style={{ left: "35%" }}>35%</span>
        <span className="absolute -translate-x-1/2" style={{ left: "65%" }}>65%</span>
        <span className="absolute right-0">100%</span>
        <span className="absolute top-4 whitespace-nowrap" style={{ left: `${Math.min(80, Math.max(0, p0 * 100 - 2))}%` }}>▲ Сургуулийн ерөнхий элсэлт {pct(p0)}%</span>
      </div>
      <div className="mt-2 flex flex-wrap gap-4 text-[11px] text-muted-foreground">
        <span className="flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-reach" />reach &lt; 35%</span>
        <span className="flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-target" />target 35–65%</span>
        <span className="flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-likely" />likely &gt; 65%</span>
      </div>
    </div>
  );
}

export function MissingState({ items }: { items: { label: string; to: "/profile" | "/materials" | "/universities" }[] }) {
  return (
    <div className="rounded-[10px] bg-mist p-8 md:p-12">
      <AlertCircle className="h-8 w-8" strokeWidth={1.25} />
      <h2 className="mt-6 text-3xl">Дутуу материал: {items.map((i) => i.label.toLowerCase()).join(", ")}</h2>
      <p className="mt-3 max-w-xl text-sm text-graphite/80">Үнэлгээ хийхийн тулд дараах мэдээллийг бөглөнө үү.</p>
      <div className="mt-8 flex flex-wrap gap-3">
        {items.map((i) => (
          <Button key={i.label} asChild variant="outline"><Link to={i.to}>{i.label} <ArrowRight /></Link></Button>
        ))}
      </div>
    </div>
  );
}
