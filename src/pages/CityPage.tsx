import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, BadgeCheck, CalendarDays, Clock, Dices, GraduationCap, Map as MapIcon, MapPin, Wallet, X } from "lucide-react";
import type { CategoryId } from "@/types";
import { CITIES, cityById } from "@/data/cities";
import { placesInCity } from "@/data/places";
import { CATEGORIES, categoryMeta } from "@/data/categories";
import { CityVisual } from "@/components/CityArt";
import { cn, localTime, money } from "@/lib/utils";
import { CityCard, PlaceCard, PlaceRow } from "@/components/cards";
import { MapView } from "@/components/MapView";
import { Container, EmptyState, Page, SectionHeader, useNow } from "@/components/ui";
import NotFound from "./NotFound";

export default function CityPage() {
  const { cityId } = useParams();
  const city = cityById(cityId);
  const now = useNow();
  const [cat, setCat] = useState<CategoryId | "all">("all");
  const [hood, setHood] = useState<string | null>(null);
  const [mapActive, setMapActive] = useState<string | null>(null);

  const places = useMemo(() => (city ? placesInCity(city.id) : []), [city]);
  const filtered = useMemo(
    () => places.filter((p) => (cat === "all" || p.category === cat) && (!hood || p.neighborhood === hood)),
    [places, cat, hood],
  );
  const featured = places.filter((p) => p.featured).slice(0, 2);
  const hoods = useMemo(() => Array.from(new Set(places.map((p) => p.neighborhood))), [places]);

  if (!city) return <NotFound />;
  const avg = Math.round(places.filter((p) => p.category === "dining" || p.category === "nightlife").reduce((s, p) => s + p.spend, 0) / Math.max(1, places.filter((p) => p.category === "dining" || p.category === "nightlife").length));
  const activePlace = places.find((p) => p.id === mapActive);

  return (
    <Page>
      {/* Hero */}
      <section className="relative isolate h-[88svh] min-h-[560px] overflow-hidden">
        <CityVisual city={city} w={2000} className="absolute inset-0 -z-10" kenburns eager />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-night-900 via-night-900/50 to-black/40" />
        <div className="absolute -bottom-32 left-1/4 -z-10 h-96 w-[700px] rounded-full blur-[140px]" style={{ background: `${city.accent}40` }} />
        <Container className="flex h-full flex-col justify-end pb-14">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}>
            <div className="mb-5 flex flex-wrap items-center gap-3 text-xs">
              <Link to="/cities" className="rounded-full border border-white/15 bg-black/30 px-3 py-1.5 text-night-200 backdrop-blur-md hover:text-white">All cities</Link>
              <span className="font-mono tracking-widest text-night-200">{city.state ? `${city.state} · ` : ""}{city.country.toUpperCase()}</span>
              {city.university && (
                <span className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-white backdrop-blur-md" style={{ borderColor: `${city.accent}66`, background: `${city.accent}22` }}>
                  <GraduationCap className="h-3.5 w-3.5" style={{ color: city.accent }} />{city.university.name} · {city.university.mascot}
                </span>
              )}
              <span className="inline-flex items-center gap-1.5 font-mono text-night-200"><Clock className="h-3.5 w-3.5" />{localTime(city.timezone, now)}</span>
            </div>
            <h1 className="display text-[clamp(4rem,14vw,12rem)] font-light leading-[0.82] tracking-tightest text-white">{city.name}</h1>
            <p className="display mt-4 text-2xl italic text-night-200 sm:text-3xl">{city.tagline}</p>
          </motion.div>
        </Container>
      </section>

      {/* Intro + stats */}
      <Container className="grid gap-12 py-16 lg:grid-cols-[1.3fr_1fr] lg:py-20">
        <div>
          <p className="text-xl leading-relaxed text-night-200 sm:text-2xl sm:leading-relaxed">{city.blurb}</p>
          <p className="mt-6 flex items-start gap-2 text-xs leading-relaxed text-night-400">
            <BadgeCheck className="mt-0.5 h-4 w-4 shrink-0 text-neon-lime" />
            Landmarks marked “Real place” are real public locations (coordinates approximate). Restaurants, bars and venues are demo listings created for this preview.
          </p>
          <div className="mt-8 flex flex-wrap gap-2">
            {city.bestFor.map((b) => <span key={b} className="rounded-full border border-white/10 px-3.5 py-1.5 text-sm text-night-200">{b}</span>)}
          </div>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link to={`/surprise?city=${city.id}`} className="btn btn-lg btn-ember"><Dices className="h-5 w-5" /> Plan a night in {city.short}</Link>
            <Link to={`/map?city=${city.id}`} className="btn btn-lg btn-ghost"><MapIcon className="h-5 w-5" /> Open map</Link>
            <Link to={`/events?city=${city.id}`} className="btn btn-lg btn-ghost"><CalendarDays className="h-5 w-5" /> Events</Link>
          </div>
        </div>
        <dl className="grid grid-cols-2 gap-px self-start overflow-hidden rounded-3xl border border-white/[0.07] bg-white/[0.07]">
          {[
            { k: "Curated places", v: places.length, icon: MapPin },
            { k: "Neighborhoods", v: hoods.length, icon: MapIcon },
            { k: "Avg. per stop", v: money(avg, city.currency), icon: Wallet },
            city.lastCall ? { k: "Last call (approx.)", v: city.lastCall, icon: Clock } : { k: city.university ? "Home team" : "Local time", v: city.university ? city.university.mascot : localTime(city.timezone, now), icon: city.university ? GraduationCap : Clock },
          ].map((s) => (
            <div key={s.k} className="bg-night-850 p-6">
              <s.icon className="mb-6 h-4 w-4 text-night-400" />
              <dd className="display text-4xl text-white">{s.v}</dd>
              <dt className="mt-1 text-xs text-night-400">{s.k}</dt>
            </div>
          ))}
        </dl>
      </Container>

      {/* Start here */}
      {featured.length > 0 && (
        <Container className="pb-16">
          <SectionHeader eyebrow="Start here" title={<>If you only do <span className="italic">two things</span></>} />
          <div className="grid gap-5 md:grid-cols-2">
            {featured.map((p, i) => <PlaceCard key={p.id} place={p} index={i} size="lg" aspect="aspect-[4/5] sm:aspect-[16/12]" showCity={false} />)}
          </div>
        </Container>
      )}

      {/* Filter + grid */}
      <section id="all" className="scroll-mt-20">
        <div className="sticky top-16 z-30 border-y border-white/[0.06] bg-night-900/85 backdrop-blur-2xl lg:top-[72px]">
          <Container className="no-scrollbar flex items-center gap-2 overflow-x-auto py-3">
            <button onClick={() => setCat("all")} className={cn("chip", cat === "all" && "chip-on")}>Everything <span className="font-mono text-[11px] opacity-60">{places.length}</span></button>
            {CATEGORIES.map((c) => {
              const n = places.filter((p) => p.category === c.id).length;
              if (!n) return null;
              return (
                <button key={c.id} onClick={() => setCat(c.id)} className={cn("chip", cat === c.id && "chip-on")}>
                  <c.icon className="h-3.5 w-3.5" style={{ color: cat === c.id ? undefined : c.color }} />{c.plural}<span className="font-mono text-[11px] opacity-60">{n}</span>
                </button>
              );
            })}
            <span className="mx-2 h-6 w-px shrink-0 bg-white/10" />
            <select
              aria-label="Neighborhood"
              value={hood ?? ""}
              onChange={(e) => setHood(e.target.value || null)}
              className="h-9 shrink-0 rounded-full border border-white/10 bg-night-800 px-4 text-sm text-night-200 outline-none focus:border-volt/60"
            >
              <option value="">All neighborhoods</option>
              {hoods.map((h) => <option key={h} value={h}>{h}</option>)}
            </select>
            {(cat !== "all" || hood) && (
              <button onClick={() => { setCat("all"); setHood(null); }} className="chip shrink-0"><X className="h-3.5 w-3.5" /> Clear</button>
            )}
          </Container>
        </div>
        <Container className="py-10">
          <div className="mb-6 text-sm text-night-400">
            {filtered.length} {filtered.length === 1 ? "place" : "places"}{cat !== "all" && ` · ${categoryMeta(cat).plural}`}{hood && ` · ${hood}`}
          </div>
          {filtered.length ? (
            <motion.div layout className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              <AnimatePresence mode="popLayout">
                {filtered.map((p, i) => (
                  <motion.div key={p.id} layout initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ duration: 0.3 }}>
                    <PlaceCard place={p} index={i % 4} showCity={false} />
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>
          ) : (
            <EmptyState icon={<MapPin className="h-6 w-6" />} title="Nothing here yet" body="No places match that combination. Try another category or neighborhood.">
              <button onClick={() => { setCat("all"); setHood(null); }} className="btn btn-md btn-ghost">Reset filters</button>
            </EmptyState>
          )}
        </Container>
      </section>

      {/* Map */}
      <Container className="py-12">
        <SectionHeader eyebrow="On the map" title={<>{city.name}, <span className="italic">pinned</span></>} to={`/map?city=${city.id}`} linkLabel="Full map" />
        <div className="grid gap-4 lg:grid-cols-[1fr_360px]">
          <div className="relative h-[460px] overflow-hidden rounded-3xl border border-white/[0.07] lg:h-[560px]">
            <MapView places={places} activeId={mapActive} onSelect={setMapActive} center={city.center} zoom={city.zoom} viewKey={city.id} className="h-full w-full" scrollWheel={false} fit />
            <AnimatePresence>
              {activePlace && (
                <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 16 }} className="absolute inset-x-3 bottom-3 z-[500] lg:hidden">
                  <div className="glass-strong rounded-2xl p-2"><PlaceRow place={activePlace} right={<ArrowRight className="h-4 w-4 text-night-300" />} /></div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <div className="hidden max-h-[560px] space-y-2 overflow-y-auto pr-1 lg:block">
            {places.map((p) => (
              <div key={p.id} onMouseEnter={() => setMapActive(p.id)}>
                <PlaceRow place={p} active={p.id === mapActive} />
              </div>
            ))}
          </div>
        </div>
      </Container>

      {/* Other cities */}
      <Container className="py-16">
        <SectionHeader eyebrow="Keep exploring" title={<>{city.kind === "college" ? "Nearby college towns" : "Other cities"}, <span className="italic">other nights</span></>} to={`/cities?kind=${city.kind}`} linkLabel="See all" />
        <div className="no-scrollbar -mx-5 flex gap-4 overflow-x-auto px-5 sm:mx-0 sm:grid sm:grid-cols-2 sm:px-0 lg:grid-cols-4">
          {CITIES.filter((c) => c.id !== city.id && c.kind === city.kind).sort((a, b) => Math.hypot(a.center[0] - city.center[0], a.center[1] - city.center[1]) - Math.hypot(b.center[0] - city.center[0], b.center[1] - city.center[1])).slice(0, 4).map((c, i) => <CityCard key={c.id} city={c} index={i} className="w-[70vw] shrink-0 sm:w-auto" />)}
        </div>
      </Container>
    </Page>
  );
}
