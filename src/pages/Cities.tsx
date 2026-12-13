import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Building2, GraduationCap, Search, X } from "lucide-react";
import { CITIES } from "@/data/cities";
import { CityCard } from "@/components/cards";
import { Container, EmptyState, Page } from "@/components/ui";
import { cn } from "@/lib/utils";

const TABS = [
  { id: "all", label: "All cities", icon: null },
  { id: "college", label: "College towns", icon: GraduationCap },
  { id: "major", label: "Major cities", icon: Building2 },
] as const;

export default function Cities() {
  const [params, setParams] = useSearchParams();
  const kind = (params.get("kind") ?? "all") as "all" | "college" | "major";
  const q = params.get("q") ?? "";
  const set = (k: string, v: string | null) => { const n = new URLSearchParams(params); v ? n.set(k, v) : n.delete(k); setParams(n, { replace: true }); };

  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    return CITIES.filter((c) => (kind === "all" || c.kind === kind) && (!t || [c.name, c.state, c.university?.name, c.university?.short, c.university?.mascot, c.vibe].filter(Boolean).join(" ").toLowerCase().includes(t)));
  }, [kind, q]);

  return (
    <Page className="pt-28 lg:pt-36">
      <Container>
        <div className="eyebrow mb-4 flex items-center gap-2"><span className="h-px w-6 bg-gradient-to-r from-volt to-ember" />Destinations</div>
        <h1 className="display max-w-4xl text-[clamp(3rem,8vw,7rem)] font-light leading-[0.9] tracking-tightest text-white">
          Where are we <span className="italic text-gradient">going out</span> tonight?
        </h1>
        <p className="mt-6 max-w-xl text-lg text-night-300">{CITIES.length} cities, from big-city nightlife to the college towns that empty out every Saturday for the game.</p>

        <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="inline-flex shrink-0 rounded-full border border-white/[0.08] bg-night-850 p-1" role="tablist">
            {TABS.map((t) => (
              <button key={t.id} role="tab" aria-selected={kind === t.id} onClick={() => set("kind", t.id === "all" ? null : t.id)} className={cn("relative inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm transition", kind === t.id ? "text-night-950" : "text-night-300 hover:text-white")}>
                {kind === t.id && <motion.span layoutId="cities-tab" className="absolute inset-0 rounded-full bg-white" transition={{ type: "spring", stiffness: 400, damping: 32 }} />}
                {t.icon && <t.icon className="relative h-4 w-4" />}<span className="relative">{t.label}</span>
              </button>
            ))}
          </div>
          <div className="relative flex-1 sm:max-w-sm">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-night-400" />
            <input value={q} onChange={(e) => set("q", e.target.value || null)} placeholder="Search city, state, school or mascot" aria-label="Search cities" className="input h-12 rounded-full pl-11 pr-10" />
            {q && <button onClick={() => set("q", null)} aria-label="Clear search" className="absolute right-3 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full bg-white/10"><X className="h-3.5 w-3.5" /></button>}
          </div>
          <span className="text-sm text-night-400 sm:ml-auto">{list.length} {list.length === 1 ? "city" : "cities"}</span>
        </div>

        <div className="mt-10">
          {list.length ? (
            <motion.div layout className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              <AnimatePresence mode="popLayout">
                {list.map((c, i) => (
                  <motion.div key={c.id} layout initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ duration: 0.25 }}>
                    <CityCard city={c} index={i % 4} />
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>
          ) : (
            <EmptyState icon={<Search className="h-6 w-6" />} title="No cities found" body="Try a state abbreviation, a school name or a mascot.">
              <button onClick={() => setParams({}, { replace: true })} className="btn btn-md btn-primary">Show all cities</button>
            </EmptyState>
          )}
        </div>
      </Container>
    </Page>
  );
}
