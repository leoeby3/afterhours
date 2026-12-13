import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown, GraduationCap, MapPin, Search, X } from "lucide-react";
import { CITIES, cityById } from "@/data/cities";
import { cn } from "@/lib/utils";

/** Searchable city dropdown, grouped by college towns and major cities. */
export function CityPicker({ value, onChange, allowAll, allLabel = "All cities", className, size = "md", align = "left" }: {
  value: string | null;
  onChange: (id: string | null) => void;
  allowAll?: boolean;
  allLabel?: string;
  className?: string;
  size?: "sm" | "md";
  align?: "left" | "right";
}) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const ref = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const city = cityById(value);

  useEffect(() => {
    if (!open) return;
    setQ("");
    setTimeout(() => inputRef.current?.focus(), 30);
    const onDown = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", onDown); document.removeEventListener("keydown", onKey); };
  }, [open]);

  const groups = useMemo(() => {
    const t = q.trim().toLowerCase();
    const match = CITIES.filter((c) => !t || [c.name, c.state, c.university?.name, c.university?.short, c.short].filter(Boolean).join(" ").toLowerCase().includes(t));
    return [
      { label: "Major cities", items: match.filter((c) => c.kind === "major").sort((a, b) => a.name.localeCompare(b.name)) },
      { label: "College towns", items: match.filter((c) => c.kind === "college").sort((a, b) => a.name.localeCompare(b.name)) },
    ].filter((g) => g.items.length);
  }, [q]);

  const pick = (id: string | null) => { onChange(id); setOpen(false); };

  return (
    <div ref={ref} className={cn("relative", className)}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={cn(
          "inline-flex w-full items-center gap-2 rounded-full border border-white/10 bg-night-850 text-left text-white transition hover:border-white/25",
          size === "sm" ? "h-9 pl-3.5 pr-3 text-sm" : "h-11 pl-4 pr-3.5 text-sm",
        )}
      >
        {city?.university ? <GraduationCap className="h-4 w-4 shrink-0" style={{ color: city.accent }} /> : <MapPin className="h-4 w-4 shrink-0 text-night-400" />}
        <span className="min-w-0 flex-1 truncate">{city ? `${city.name}${city.state ? `, ${city.state}` : ""}` : allLabel}</span>
        <ChevronDown className={cn("h-4 w-4 shrink-0 text-night-400 transition", open && "rotate-180")} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.15 }}
            className={cn("glass-strong absolute z-[700] mt-2 w-[min(340px,calc(100vw-2rem))] overflow-hidden rounded-2xl shadow-2xl", align === "right" ? "right-0" : "left-0")}
          >
            <div className="relative border-b border-white/[0.07] p-2">
              <Search className="pointer-events-none absolute left-5 top-1/2 h-4 w-4 -translate-y-1/2 text-night-400" />
              <input ref={inputRef} value={q} onChange={(e) => setQ(e.target.value)} placeholder="City, state or university" aria-label="Search cities" className="h-10 w-full rounded-xl bg-night-800 pl-9 pr-9 text-sm text-white outline-none placeholder:text-night-500" />
              {q && <button onClick={() => setQ("")} aria-label="Clear" className="absolute right-4 top-1/2 -translate-y-1/2 text-night-400 hover:text-white"><X className="h-4 w-4" /></button>}
            </div>
            <div role="listbox" className="max-h-[340px] overflow-y-auto p-1.5">
              {allowAll && !q && <Option active={!value} onClick={() => pick(null)} label={allLabel} />}
              {groups.map((g) => (
                <div key={g.label}>
                  <div className="eyebrow px-3 pb-1 pt-3 text-[10px]">{g.label}</div>
                  {g.items.map((c) => (
                    <Option key={c.id} active={value === c.id} onClick={() => pick(c.id)} label={c.name} sub={c.university ? c.university.short : c.state} color={c.accent} />
                  ))}
                </div>
              ))}
              {!groups.length && <div className="px-3 py-6 text-center text-sm text-night-400">No cities match “{q}”.</div>}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Option({ active, onClick, label, sub, color }: { active: boolean; onClick: () => void; label: string; sub?: string; color?: string }) {
  return (
    <button type="button" role="option" aria-selected={active} onClick={onClick} className={cn("flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm transition", active ? "bg-white/10 text-white" : "text-night-200 hover:bg-white/[0.06] hover:text-white")}>
      <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: color ?? "#6f6b7b" }} />
      <span className="min-w-0 flex-1 truncate">{label}</span>
      {sub && <span className="shrink-0 text-xs text-night-500">{sub}</span>}
      {active && <Check className="h-4 w-4 shrink-0 text-volt-soft" />}
    </button>
  );
}
