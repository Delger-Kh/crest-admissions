import { useEffect, useRef, useState } from "react";
import { Check, Loader2 } from "lucide-react";

/** Shows «Хадгалж байна…» briefly after any change in `watch`, then «Ноорог хадгалагдсан». */
export function Autosave({ watch }: { watch: unknown }) {
  const [saving, setSaving] = useState(false);
  const first = useRef(true);
  const key = JSON.stringify(watch);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    setSaving(true);
    const t = setTimeout(() => setSaving(false), 700);
    return () => clearTimeout(t);
  }, [key]);
  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground" aria-live="polite">
      {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />}
      {saving ? "Хадгалж байна…" : "Ноорог хадгалагдсан"}
    </span>
  );
}
