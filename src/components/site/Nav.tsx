import { Link, useNavigate } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export const NAV_LINKS = [
  { to: "/", label: "Нүүр" },
  { to: "/universities", label: "Их сургуулиуд" },
  { to: "/profile", label: "Профайл" },
  { to: "/materials", label: "Материал" },
  { to: "/result", label: "Үнэлгээ" },
  { to: "/history", label: "Түүх" },
] as const;

export function Logo({ inverted = false }: { inverted?: boolean }) {
  return (
    <Link to="/" className="flex items-center gap-2" aria-label="AdmitPath нүүр">
      <span className={`grid h-7 w-7 place-items-center rounded-full ${inverted ? "bg-paper text-ink" : "bg-ink text-paper"}`}>
        <span className="font-display text-xs font-bold">A</span>
      </span>
      <span className="font-display text-base font-bold uppercase tracking-tight">AdmitPath</span>
    </Link>
  );
}

export function Nav({ overlay = false }: { overlay?: boolean }) {
  const { state, update } = useStore();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const user = state.user;
  const tone = overlay ? "text-paper" : "text-ink";

  const logout = () => {
    update((s) => ({ ...s, user: null }));
    navigate({ to: "/" });
  };

  return (
    <header className={`${overlay ? "absolute inset-x-0 top-0 z-30" : "relative z-30 border-b border-mist bg-paper"} ${tone}`}>
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-5 md:px-8">
        <Logo inverted={overlay} />
        <nav className="hidden items-center gap-7 lg:flex" aria-label="Үндсэн цэс">
          {NAV_LINKS.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              activeOptions={{ exact: l.to === "/" }}
              className={`text-[13px] transition-opacity hover:opacity-100 ${overlay ? "opacity-80" : "opacity-60"} data-[status=active]:font-semibold data-[status=active]:opacity-100`}
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  className={`grid h-9 w-9 place-items-center rounded-full border text-sm font-semibold transition-colors ${overlay ? "border-paper/70 hover:bg-paper hover:text-ink" : "border-ink hover:bg-ink hover:text-paper"}`}
                  aria-label="Хэрэглэгчийн цэс"
                >
                  {user.name.charAt(0).toUpperCase()}
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>
                  <div className="text-sm">{user.name}</div>
                  <div className="text-xs font-normal text-muted-foreground">{user.email}</div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onSelect={() => navigate({ to: "/account" })}>Бүртгэл ба хувийн өгөгдөл</DropdownMenuItem>
                <DropdownMenuItem onSelect={() => navigate({ to: "/activities" })}>Хичээлээс гадуурх үйл ажиллагаа</DropdownMenuItem>
                <DropdownMenuItem onSelect={() => navigate({ to: "/recommendations" })}>Зөвлөмж</DropdownMenuItem>
                <DropdownMenuItem onSelect={() => navigate({ to: "/admin" })}>Админ самбар</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onSelect={logout}>Гарах</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button asChild size="sm" variant={overlay ? "outline-light" : "outline"}>
              <Link to="/auth">Нэвтрэх</Link>
            </Button>
          )}
          <button className="grid h-9 w-9 place-items-center lg:hidden" onClick={() => setOpen((v) => !v)} aria-label="Цэс нээх">
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>
      {open && (
        <div className="border-t border-fog bg-paper text-ink lg:hidden">
          <nav className="mx-auto flex max-w-7xl flex-col px-5 py-3">
            {[...NAV_LINKS, { to: "/activities", label: "Хичээлээс гадуурх үйл ажиллагаа" }, { to: "/recommendations", label: "Зөвлөмж" }, { to: "/account", label: "Бүртгэл" }].map((l) => (
              <Link key={l.to} to={l.to} onClick={() => setOpen(false)} className="border-b border-mist py-3 text-sm last:border-0 data-[status=active]:font-semibold" activeOptions={{ exact: l.to === "/" }}>
                {l.label}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
