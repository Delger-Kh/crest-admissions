import type { ReactNode } from "react";
import { Info } from "lucide-react";
import type { Level } from "@/lib/types";
import { Nav } from "./Nav";
import { Footer } from "./Footer";

export const DISCLAIMER = "Магадлал нь таамаглал бөгөөд элсэлтийн баталгаа биш.";

export function PageShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <Nav />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}

/** Page heading: big uppercase title left, small grey caption right. */
export function PageHeader({ title, caption, eyebrow }: { title: string; caption?: string; eyebrow?: string }) {
  return (
    <div className="mx-auto max-w-7xl px-5 pb-10 pt-12 md:px-8 md:pt-16">
      {eyebrow && <div className="eyebrow mb-3">{eyebrow}</div>}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <h1 className="display-section md:text-6xl">{title}</h1>
        {caption && <p className="max-w-sm text-sm text-muted-foreground md:text-right">{caption}</p>}
      </div>
    </div>
  );
}

export function SectionTitle({ title, caption, dark = false }: { title: string; caption?: string; dark?: boolean }) {
  return (
    <div className="mb-10 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
      <h2 className="display-section">{title}</h2>
      {caption && <p className={`max-w-xs text-sm md:text-right ${dark ? "text-on-dark-muted" : "text-muted-foreground"}`}>{caption}</p>}
    </div>
  );
}

export function Container({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto max-w-7xl px-5 md:px-8 ${className}`}>{children}</div>;
}

const LEVEL_DOT: Record<Level, string> = { reach: "bg-reach", target: "bg-target", likely: "bg-likely" };
export const levelBar = (l: Level) => LEVEL_DOT[l];

export function LevelBadge({ levels, size = "md" }: { levels: Level[]; size?: "sm" | "md" }) {
  return (
    <span className={`inline-flex items-center gap-2 rounded-full border border-ink ${size === "sm" ? "px-2.5 py-0.5 text-xs" : "px-3.5 py-1 text-sm"} font-medium`}>
      <span className="flex -space-x-0.5">
        {levels.map((l) => <span key={l} className={`h-2 w-2 rounded-full ring-1 ring-paper ${LEVEL_DOT[l]}`} />)}
      </span>
      {levels.join(" / ")}
    </span>
  );
}

export function Disclaimer({ dark = false }: { dark?: boolean }) {
  return (
    <p className={`flex items-start gap-2 text-xs ${dark ? "text-on-dark-muted" : "text-muted-foreground"}`}>
      <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
      {DISCLAIMER}
    </p>
  );
}

export function FieldError({ children }: { children?: ReactNode }) {
  if (!children) return null;
  return <p className="mt-1.5 text-xs text-reach" role="alert">{children}</p>;
}

export function Label({ children, htmlFor }: { children: ReactNode; htmlFor?: string }) {
  return <label htmlFor={htmlFor} className="eyebrow block">{children}</label>;
}
