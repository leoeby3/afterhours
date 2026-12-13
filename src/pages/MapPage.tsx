import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Clock, Heart, MapPin, Search, X } from "lucide-react";
import type { CategoryId } from "@/types";
import { CITIES, cityById } from "@/data/cities";
import { placesInCity } from "@/data/places";
import { CATEGORIES } from "@/data/categories";
import { placeImages } from "@/lib/images";
import { cn, formatDuration, money } from "@/lib/utils";
import { useStore } from "@/store/useStore";
import { MapView } from "@/components/MapView";
import { AddToNightButton, PlaceRow } from "@/components/cards";
import { CategoryBadge, FavoriteButton, PriceTag, Rating, SmartImage, placeColor } from "@/components/ui";

export default function MapPage() {
  const [params, setParams] = useSearchParams();
  const cityId = cityById(params.get("city"))?.id ?? CITIES[0].id;
  const city = cityById(cityId)!;
  const [cats, setCats] = useState<Set<CategoryId>>(new Set());
  const [q, setQ] = useState("");
  const [savedOnly, setSavedOnly] = useState(false);
  const [active, setActive] = useState<string | null>(params.get("place"));
  const favorites = useStore((s) => s.favorites);
  const listRef = useRef<HTMLDivElement>(null);

  const all = useMemo(() => placesInCity(cityId), [cityId]);
  const places = useMemo(() => {
    const term = q.trim().toLowerCase();
    return all.filter((p) =>
      (!cats.size || cats.has(p.category)) &&
      (!savedOnly || favorites.includes(p.id)) &&
      (!term || [p.name, p.neighborhood, p.kind, ...p.tags].join(" ").toLowerCase().includes(term)),
    );
  }, [all, cats, q, savedOnly, favorites]);

  useEffect(() => { if (active && !places.some((p) => p.id === active)) setActive(null); }, [places, active]);
  useEffect(() => {
    if (!active) return;
    listRef.current?.querySelector(`[data-id="${active}"]`)?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [active]);

  const setCity = (id: string) => { setParams({ city: id }, { replace: true }); setActive(null); };
  const toggleCat = (c: CategoryId) => setCats((s) => { const n = new Set(s); n.has(c) ? n.delete(c) : n.add(c); return n; });
  const activePlace = places.find((p) => p.id === active) ?? null;

  return (
    <main className="fixed inset-x-0 bottom-16 top-16 flex lg:bottom-0 lg:top-[72px]">
      {/* Sidebar (desktop) */}
      <aside className="hidden w-[420px] shrink-0 flex-col border-r border-white/[0.06] bg-night-900 lg:flex">
        <div className="space-y-5 border-b border-white/[0.06] p-6">
          <div>
            <div className="eyebrow mb-2">Interactive map</div>
            <h1 className="display text-4xl text-white">{city.name} <span className="italic text-night-400">after dark</span></h1>
          </div>
          <CityPills cityId={cityId} onChange={setCity} short />
          <div className="relative">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-night-400" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Search ${city.name}…`} className="input pl-11" aria-label="Search places on map" />
          </div>
          <Filters cats={cats} toggle={toggleCat} clear={() => setCats(new Set())} savedOnly={savedOnly} setSavedOnly={setSavedOnly} />
        </div>
        <div ref={listRef} className="flex-1 space-y-2 overflow-y-auto p-4">
          <div className="px-2 pb-1 text-xs text-night-400">{places.length} of {all.length} places</div>
          {places.map((p) => (
            <div key={p.id} data-id={p.id}><PlaceRow place={p} active={p.id === active} onClick={() => setActive(p.id)} /></div>
          ))}
          {!places.length && <div className="p-8 text-center text-sm text-night-400">No places match these filters.</div>}
        </div>
      </aside>

      {/* Map */}
      <div className="relative flex-1">
        <MapView places={places} activeId={active} onSelect={setActive} center={city.center} zoom={city.zoom} viewKey={cityId} className="absolute inset-0 h-full w-full" fit dimOthers />

        {/* Mobile overlay controls */}
        <div className="pointer-events-none absolute inset-x-0 top-0 z-[500] space-y-2 bg-gradient-to-b from-night-900/90 to-transparent p-3 pb-8 lg:hidden">
          <div className="pointer-events-auto"><CityPills cityId={cityId} onChange={setCity} /></div>
          <div className="pointer-events-auto"><Filters cats={cats} toggle={toggleCat} clear={() => setCats(new Set())} savedOnly={savedOnly} setSavedOnly={setSavedOnly} compact /></div>
        </div>

        {/* Legend (desktop) */}
        <div className="glass absolute left-4 top-4 z-[500] hidden rounded-2xl px-4 py-3 lg:block">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
            {CATEGORIES.map((c) => (
              <span key={c.id} className="inline-flex items-center gap-1.5 text-xs text-night-200"><span className="h-2.5 w-2.5 rounded-full" style={{ background: c.color }} />{c.label}</span>
            ))}
          </div>
        </div>

        {/* Info card */}
        <AnimatePresence>
          {activePlace && (
            <motion.div
              key={activePlace.id}
              initial={{ opacity: 0, y: 30, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 20, scale: 0.98 }}
              transition={{ type: "spring", stiffness: 360, damping: 30 }}
              className="absolute inset-x-3 bottom-3 z-[600] sm:left-auto sm:right-4 sm:top-4 sm:bottom-auto sm:w-[380px]"
            >
              <div className="glass-strong overflow-hidden rounded-3xl shadow-2xl">
                <div className="relative h-40 sm:h-52">
                  <SmartImage srcs={placeImages(activePlace, 800)} alt={activePlace.name} color={placeColor(activePlace)} className="absolute inset-0" />
                  <div className="absolute inset-0 bg-gradient-to-t from-night-900 via-transparent to-black/30" />
                  <div className="absolute inset-x-0 top-0 flex items-start justify-between p-3">
                    <CategoryBadge category={activePlace.category} kind={activePlace.kind} />
                    <div className="flex gap-2">
                      <FavoriteButton placeId={activePlace.id} size="sm" />
                      <button onClick={() => setActive(null)} aria-label="Close" className="grid h-8 w-8 place-items-center rounded-full border border-white/15 bg-black/40 backdrop-blur-md hover:bg-black/60"><X className="h-4 w-4" /></button>
                    </div>
                  </div>
                </div>
                <div className="p-5 pt-1">
                  <h2 className="display text-3xl leading-tight text-white">{activePlace.name}</h2>
                  <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-night-300">
                    <span className="inline-flex items-center gap-1"><MapPin className="h-3 w-3" />{activePlace.neighborhood}</span>
                    <PriceTag price={activePlace.price} />
                    <Rating value={activePlace.rating} reviews={activePlace.reviews} />
                  </div>
                  <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-night-200">{activePlace.short}</p>
                  <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-night-400">
                    <span className="inline-flex items-center gap-1"><Clock className="h-3 w-3" />{activePlace.hours}</span>
                    <span>{activePlace.spend ? `~${money(activePlace.spend, city.currency)}/pp` : "Free"} · {formatDuration(activePlace.duration)}</span>
                  </div>
                  <div className="mt-5 flex gap-2">
                    <Link to={`/place/${activePlace.id}`} className="btn btn-md btn-ghost flex-1">Details <ArrowUpRight className="h-4 w-4" /></Link>
                    <AddToNightButton placeId={activePlace.id} className="btn-md h-11 flex-1" />
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Mobile carousel when nothing selected */}
        {!activePlace && (
          <div className="no-scrollbar absolute inset-x-0 bottom-3 z-[500] flex snap-x gap-2 overflow-x-auto px-3 lg:hidden">
            {places.map((p) => (
              <div key={p.id} className="glass-strong w-[82vw] max-w-sm shrink-0 snap-center rounded-2xl p-1.5">
                <PlaceRow place={p} onClick={() => setActive(p.id)} />
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

function CityPills({ cityId, onChange, short }: { cityId: string; onChange: (id: string) => void; short?: boolean }) {
  return (
    <div className={cn("no-scrollbar flex gap-1.5 overflow-x-auto rounded-full border border-white/[0.07] bg-night-850/90 p-1 backdrop-blur-xl", short && "justify-between")}>
      {CITIES.map((c) => (
        <button key={c.id} onClick={() => onChange(c.id)} className={cn("relative h-8 shrink-0 rounded-full px-3.5 text-xs font-medium transition", short && "flex-1", c.id === cityId ? "text-night-950" : "text-night-300 hover:text-white")}>
          {c.id === cityId && <motion.span layoutId={short ? "map-city-s" : "map-city-m"} className="absolute inset-0 rounded-full bg-white" transition={{ type: "spring", stiffness: 400, damping: 32 }} />}
          <span className={cn("relative", short && "font-mono tracking-widest")} title={c.name}>{short ? c.short : c.name}</span>
        </button>
      ))}
    </div>
  );
}

function Filters({ cats, toggle, clear, savedOnly, setSavedOnly, compact }: {
  cats: Set<CategoryId>; toggle: (c: CategoryId) => void; clear: () => void; savedOnly: boolean; setSavedOnly: (v: boolean) => void; compact?: boolean;
}) {
  return (
    <div className={cn("flex gap-2", compact ? "no-scrollbar overflow-x-auto" : "flex-wrap")}>
      <button onClick={clear} className={cn("chip h-8 shrink-0 text-xs", !cats.size && "chip-on", compact && "bg-night-850/90 backdrop-blur-xl")}>All</button>
      {CATEGORIES.map((c) => {
        const on = cats.has(c.id);
        return (
          <button key={c.id} onClick={() => toggle(c.id)} aria-pressed={on} className={cn("chip h-8 shrink-0 text-xs", compact && "bg-night-850/90 backdrop-blur-xl")} style={on ? { background: c.color, color: "#0b0a10", borderColor: "transparent" } : undefined}>
            <c.icon className="h-3.5 w-3.5" style={on ? undefined : { color: c.color }} />{c.plural}
          </button>
        );
      })}
      <button onClick={() => setSavedOnly(!savedOnly)} aria-pressed={savedOnly} className={cn("chip h-8 shrink-0 text-xs", savedOnly && "border-neon-pink/50 bg-neon-pink/20 text-white", compact && !savedOnly && "bg-night-850/90 backdrop-blur-xl")}>
        <Heart className={cn("h-3.5 w-3.5", savedOnly ? "fill-neon-pink text-neon-pink" : "text-neon-pink")} />Saved
      </button>
    </div>
  );
}
