import { useEffect, useMemo, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Heart, Search, SearchX, SlidersHorizontal, X } from "lucide-react";
import type { CategoryId, Place } from "@/types";
import { CITIES, cityById } from "@/data/cities";
import { CityPicker } from "@/components/CityPicker";
import { PLACES } from "@/data/places";
import { CATEGORIES, VIBES } from "@/data/categories";
import { cn } from "@/lib/utils";
import { useStore } from "@/store/useStore";
import { PlaceCard } from "@/components/cards";
import { Container, EmptyState, Page } from "@/components/ui";

const SORTS = {
  featured: { label: "Featured", fn: (a: Place, b: Place) => Number(!!b.featured) - Number(!!a.featured) || b.rating - a.rating },
  rating: { label: "Top rated", fn: (a: Place, b: Place) => b.rating - a.rating || b.reviews - a.reviews },
  "price-asc": { label: "Price: low to high", fn: (a: Place, b: Place) => a.price - b.price || a.spend - b.spend },
  "price-desc": { label: "Price: high to low", fn: (a: Place, b: Place) => b.price - a.price || b.spend - a.spend },
  name: { label: "A–Z", fn: (a: Place, b: Place) => a.name.localeCompare(b.name) },
} as const;
type SortKey = keyof typeof SORTS;

const list = (v: string | null) => (v ? v.split(",").filter(Boolean) : []);

export default function Discover() {
  const [params, setParams] = useSearchParams();
  const inputRef = useRef<HTMLInputElement>(null);
  const favorites = useStore((s) => s.favorites);

  const q = params.get("q") ?? "";
  const city = params.get("city") ?? "";
  const cats = list(params.get("category")) as CategoryId[];
  const prices = list(params.get("price")).map(Number);
  const vibe = params.get("vibe") ?? "";
  const savedOnly = params.get("saved") === "1";
  const sort = (params.get("sort") as SortKey) in SORTS ? (params.get("sort") as SortKey) : "featured";

  useEffect(() => { if (params.get("focus")) { inputRef.current?.focus(); update({ focus: null }); } }, []); // eslint-disable-line react-hooks/exhaustive-deps

  function update(patch: Record<string, string | null>) {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(patch)) (v ? next.set(k, v) : next.delete(k));
    setParams(next, { replace: true });
  }
  const toggleIn = (key: string, arr: (string | number)[], v: string | number) => {
    const s = new Set(arr.map(String));
    s.has(String(v)) ? s.delete(String(v)) : s.add(String(v));
    update({ [key]: [...s].join(",") || null });
  };

  const results = useMemo(() => {
    const terms = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return PLACES.filter((p) => {
      if (city && p.cityId !== city) return false;
      if (cats.length && !cats.includes(p.category)) return false;
      if (prices.length && !prices.includes(p.price)) return false;
      if (vibe && !p.vibes.includes(vibe as Place["vibes"][number])) return false;
      if (savedOnly && !favorites.includes(p.id)) return false;
      if (terms.length) {
        const hay = [p.name, p.kind, p.neighborhood, p.short, p.cityId.replace("-", " "), ...p.tags].join(" ").toLowerCase();
        if (!terms.every((t) => hay.includes(t))) return false;
      }
      return true;
    }).sort(SORTS[sort].fn);
  }, [q, city, cats, prices, vibe, savedOnly, favorites, sort]);

  const activeCount = (city ? 1 : 0) + cats.length + prices.length + (vibe ? 1 : 0) + (savedOnly ? 1 : 0) + (q ? 1 : 0);
  const clearAll = () => setParams(new URLSearchParams(), { replace: true });

  return (
    <Page className="pt-28 lg:pt-36">
      <Container>
        <div className="grid items-end gap-8 lg:grid-cols-[1fr_auto]">
          <div>
            <div className="eyebrow mb-4 flex items-center gap-2"><span className="h-px w-6 bg-gradient-to-r from-volt to-ember" />Discover</div>
            <h1 className="display text-[clamp(3rem,8vw,6.5rem)] font-light leading-[0.9] tracking-tightest text-white">
              Find your <span className="italic text-gradient">kind of place.</span>
            </h1>
          </div>
          <p className="max-w-sm text-night-300 lg:text-right">{PLACES.length} hand-picked spots across {CITIES.length} cities. Search by name, neighborhood or mood.</p>
        </div>

        {/* Search */}
        <div className="relative mt-10">
          <Search className="pointer-events-none absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-night-400" />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => update({ q: e.target.value || null })}
            placeholder="Try “jazz”, “rooftop”, “Soho” or “speakeasy”"
            aria-label="Search places"
            className="h-16 w-full rounded-2xl border border-white/[0.08] bg-night-850 pl-14 pr-14 text-lg text-white outline-none transition placeholder:text-night-500 focus:border-volt/60 focus:ring-4 focus:ring-volt/15"
          />
          {q && <button onClick={() => update({ q: null })} aria-label="Clear search" className="absolute right-4 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-night-200 hover:bg-white/20"><X className="h-4 w-4" /></button>}
        </div>

        {/* Filters */}
        <div className="mt-6 space-y-3">
          <FilterRow label="City">
            <CityPicker value={city || null} onChange={(id) => update({ city: id })} allowAll className="w-full sm:w-72" />
            {["new-york", "miami", "austin", "nashville", "state-college", "athens-ga"].map((id) => {
              const c = cityById(id)!;
              return <button key={id} onClick={() => update({ city: city === id ? null : id })} className={cn("chip hidden sm:inline-flex", city === id && "chip-on")}>{c.name}</button>;
            })}
          </FilterRow>
          <FilterRow label="Type">
            {CATEGORIES.map((c) => {
              const on = cats.includes(c.id);
              return (
                <button key={c.id} onClick={() => toggleIn("category", cats, c.id)} aria-pressed={on} className="chip" style={on ? { background: c.color, color: "#0b0a10", borderColor: "transparent" } : undefined}>
                  <c.icon className="h-3.5 w-3.5" style={on ? undefined : { color: c.color }} />{c.plural}
                </button>
              );
            })}
          </FilterRow>
          <FilterRow label="More">
            {[1, 2, 3, 4].map((p) => (
              <button key={p} onClick={() => toggleIn("price", prices, p)} aria-pressed={prices.includes(p)} aria-label={`Price level ${p}`} className={cn("chip font-mono", prices.includes(p) && "chip-on")}>{"$".repeat(p)}</button>
            ))}
            <span className="mx-1 h-6 w-px shrink-0 bg-white/10" />
            {VIBES.map((v) => (
              <button key={v.id} onClick={() => update({ vibe: vibe === v.id ? null : v.id })} className={cn("chip", vibe === v.id && "chip-on")}><span>{v.emoji}</span>{v.label}</button>
            ))}
            <span className="mx-1 h-6 w-px shrink-0 bg-white/10" />
            <button onClick={() => update({ saved: savedOnly ? null : "1" })} aria-pressed={savedOnly} className={cn("chip", savedOnly && "border-neon-pink/50 bg-neon-pink/20 text-white")}>
              <Heart className={cn("h-3.5 w-3.5 text-neon-pink", savedOnly && "fill-neon-pink")} />Saved only
            </button>
          </FilterRow>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.06] pt-6">
          <div className="flex items-center gap-3 text-sm text-night-300">
            <span><span className="font-medium text-white">{results.length}</span> {results.length === 1 ? "place" : "places"}</span>
            {activeCount > 0 && <button onClick={clearAll} className="inline-flex items-center gap-1 text-night-400 underline-offset-4 hover:text-white hover:underline"><X className="h-3.5 w-3.5" />Clear {activeCount} filter{activeCount > 1 ? "s" : ""}</button>}
          </div>
          <label className="flex items-center gap-2 text-sm text-night-300">
            <SlidersHorizontal className="h-4 w-4" />
            <span className="sr-only sm:not-sr-only">Sort</span>
            <select value={sort} onChange={(e) => update({ sort: e.target.value === "featured" ? null : e.target.value })} className="h-10 rounded-full border border-white/10 bg-night-850 px-4 text-sm text-white outline-none focus:border-volt/60">
              {Object.entries(SORTS).map(([k, s]) => <option key={k} value={k}>{s.label}</option>)}
            </select>
          </label>
        </div>

        <div className="mt-8">
          {results.length ? (
            <motion.div layout className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              <AnimatePresence mode="popLayout">
                {results.map((p, i) => (
                  <motion.div key={p.id} layout initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ duration: 0.3 }}>
                    <PlaceCard place={p} index={i % 4} />
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>
          ) : (
            <EmptyState icon={<SearchX className="h-6 w-6" />} title="No doors open here" body={savedOnly && !favorites.length ? "You haven't saved anything yet. Tap the heart on any place to keep it." : "Nothing matches that combination. Loosen a filter or try a different search."}>
              <button onClick={clearAll} className="btn btn-md btn-primary">Clear all filters</button>
            </EmptyState>
          )}
        </div>
      </Container>
    </Page>
  );
}

function FilterRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3">
      <span className="eyebrow hidden w-12 shrink-0 sm:block">{label}</span>
      <div className="no-scrollbar -mx-5 flex flex-1 items-center gap-2 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 [&:has([aria-expanded=true])]:overflow-visible">{children}</div>
    </div>
  );
}
