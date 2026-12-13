import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ArrowUpRight, Clock, Dices, MapPin, MoonStar, Plus, Sparkles } from "lucide-react";
import { CITIES, HERO_CITY_IDS, cityById } from "@/data/cities";

const HERO = HERO_CITY_IDS.map((id) => cityById(id)!);
import { PLACES, placeById, placesInCity } from "@/data/places";
import { CATEGORIES } from "@/data/categories";
import { cityImages, placeImages } from "@/lib/images";
import { cn, formatTime, localTime, money, nightTotals } from "@/lib/utils";
import { useStore } from "@/store/useStore";
import { CityCard, PlaceCard } from "@/components/cards";
import { SocialPulse } from "@/components/SocialPulse";
import { CategoryBadge, Container, Page, PriceTag, Rating, SectionHeader, SmartImage, placeColor, useNow } from "@/components/ui";

const ROTATE_MS = 8000;

export default function Home() {
  return (
    <Page>
      <Hero />
      <Marquee />
      <SocialPulse />
      <Destinations />
      <TheEdit />
      <Categories />
      <SurpriseBand />
      <Collections />
      <PlannerPromo />
    </Page>
  );
}

function Hero() {
  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const now = useNow();
  const city = HERO[idx];
  const pickOfNight = useMemo(() => placesInCity(city.id).find((p) => p.featured && p.category !== "attraction") ?? placesInCity(city.id)[0], [city.id]);

  useEffect(() => {
    if (paused) return;
    const t = setTimeout(() => setIdx((i) => (i + 1) % HERO.length), ROTATE_MS);
    return () => clearTimeout(t);
  }, [idx, paused]);

  return (
    <section className="relative isolate min-h-[100svh] overflow-hidden" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <AnimatePresence initial={false}>
        <motion.div key={city.id} className="absolute inset-0 -z-10" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 1.4 }}>
          <SmartImage srcs={cityImages(city.id, 2000)} alt={city.name} color={city.accent} className="absolute inset-0" kenburns eager />
        </motion.div>
      </AnimatePresence>
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-night-900 via-night-900/40 to-black/50" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-night-900/90 via-night-900/30 to-transparent" />
      <div className="absolute -left-40 top-1/3 -z-10 h-[500px] w-[500px] rounded-full bg-volt/25 blur-[140px]" />

      <Container className="flex min-h-[100svh] flex-col justify-end pb-10 pt-28 lg:pb-14">
        <div className="grid items-end gap-10 lg:grid-cols-[1fr_380px]">
          <div>
            <AnimatePresence mode="wait">
              <motion.div key={city.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.5 }} className="mb-6 flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/30 py-1.5 pl-2 pr-3.5 text-xs text-white backdrop-blur-md">
                  <span className="relative flex h-2 w-2"><span className="absolute inset-0 animate-ping rounded-full bg-ember/80" /><span className="relative h-2 w-2 rounded-full bg-ember" /></span>
                  Now featuring {city.name}
                </span>
                <span className="inline-flex items-center gap-1.5 font-mono text-xs text-night-200"><Clock className="h-3.5 w-3.5" />{localTime(city.timezone, now)} local · last call {city.lastCall}</span>
              </motion.div>
            </AnimatePresence>

            <h1 className="display text-[clamp(3.4rem,11vw,10rem)] font-light leading-[0.86] tracking-tightest text-white">
              The city,
              <br />
              <span className="text-gradient italic">after dark.</span>
            </h1>

            <AnimatePresence mode="wait">
              <motion.p key={city.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }} className="mt-7 max-w-xl text-base leading-relaxed text-night-200 sm:text-lg">
                {city.tagline} Curated restaurants, hidden bars, live music and college-town favorites across {CITIES.length} cities, plus your friends, events and a planner that turns it all into the perfect night.
              </motion.p>
            </AnimatePresence>

            <div className="mt-9 flex flex-wrap gap-3">
              <Link to={`/city/${city.id}`} className="btn btn-lg btn-primary group">
                Explore {city.name}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
              <Link to="/surprise" className="btn btn-lg btn-ghost backdrop-blur-md">
                <Dices className="h-5 w-5 text-ember" /> Surprise me
              </Link>
            </div>
          </div>

          {pickOfNight && (
            <AnimatePresence mode="wait">
              <motion.div key={pickOfNight.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} transition={{ duration: 0.6, delay: 0.2 }} className="hidden lg:block">
                <Link to={`/place/${pickOfNight.id}`} className="glass group block rounded-3xl p-3 transition hover:border-white/20">
                  <div className="relative aspect-[16/10] overflow-hidden rounded-2xl">
                    <SmartImage srcs={placeImages(pickOfNight, 800)} alt={pickOfNight.name} color={placeColor(pickOfNight)} className="absolute inset-0" imgClassName="transition-transform duration-1000 group-hover:scale-105" />
                    <div className="absolute left-3 top-3"><CategoryBadge category={pickOfNight.category} kind={pickOfNight.kind} /></div>
                  </div>
                  <div className="px-2 pb-2 pt-4">
                    <div className="eyebrow mb-1.5 text-ember-soft">Tonight's pick</div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="display text-2xl leading-tight text-white">{pickOfNight.name}</div>
                      <ArrowUpRight className="mt-1 h-5 w-5 shrink-0 text-night-300 transition group-hover:text-white" />
                    </div>
                    <div className="mt-2 flex items-center gap-3 text-xs text-night-300">
                      <span>{pickOfNight.neighborhood}</span><PriceTag price={pickOfNight.price} /><Rating value={pickOfNight.rating} />
                    </div>
                  </div>
                </Link>
              </motion.div>
            </AnimatePresence>
          )}
        </div>

        <div className="mt-12 grid grid-cols-5 gap-2 sm:gap-4" role="tablist" aria-label="Featured city">
          {HERO.map((c, i) => (
            <button key={c.id} role="tab" aria-selected={i === idx} onClick={() => setIdx(i)} className="group text-left">
              <div className="relative h-[2px] overflow-hidden rounded-full bg-white/15">
                {i === idx && (
                  <motion.span key={`${c.id}-${paused}`} className="absolute inset-y-0 left-0 bg-white" initial={{ width: paused ? "100%" : "0%" }} animate={{ width: "100%" }} transition={{ duration: paused ? 0 : ROTATE_MS / 1000, ease: "linear" }} />
                )}
                {i < idx && <span className="absolute inset-0 bg-white/50" />}
              </div>
              <div className={cn("mt-3 truncate text-xs transition sm:text-sm", i === idx ? "text-white" : "text-night-400 group-hover:text-night-200")}>
                <span className="mr-2 hidden font-mono text-[10px] text-night-500 sm:inline">0{i + 1}</span>{c.name}
              </div>
            </button>
          ))}
        </div>
      </Container>
    </section>
  );
}

function Marquee() {
  const words = ["Speakeasies", "Rooftops", "Jazz basements", "Tasting counters", "Warehouse raves", "Night cruises", "Listening bars", "Late kitchens", "Comedy cellars", "Salsa halls"];
  const row = [...words, ...words];
  return (
    <div className="relative overflow-hidden border-y border-white/[0.06] bg-night-850 py-5">
      <div className="flex w-max animate-marquee items-center gap-10 whitespace-nowrap">
        {row.map((w, i) => (
          <span key={i} className="flex items-center gap-10">
            <span className="display text-2xl italic text-night-200 sm:text-3xl">{w}</span>
            <MoonStar className={cn("h-4 w-4", i % 2 ? "text-ember" : "text-volt")} />
          </span>
        ))}
      </div>
    </div>
  );
}

function Destinations() {
  return (
    <section className="py-20 sm:py-28">
      <Container>
        <SectionHeader eyebrow="Destinations" title={<>{CITIES.length} cities. <span className="italic text-night-300">Infinite nights.</span></>} to="/cities" linkLabel="All cities" />
      </Container>
      <div className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-4 sm:gap-5 sm:px-8 lg:mx-auto lg:grid lg:max-w-[1400px] lg:grid-cols-5 lg:overflow-visible lg:px-12">
        {HERO.map((c, i) => <CityCard key={c.id} city={c} index={i} className="w-[72vw] shrink-0 snap-start sm:w-[42vw] lg:w-auto" />)}
      </div>
      <Container className="mt-16">
        <SectionHeader eyebrow="College towns" title={<>Where the <span className="italic text-gradient">campus</span> goes out</>} to="/cities?kind=college" linkLabel={`All ${CITIES.filter((c) => c.kind === "college").length} college towns`} />
      </Container>
      <div className="no-scrollbar flex snap-x gap-4 overflow-x-auto px-5 pb-4 sm:px-8 lg:px-12">
        {CITIES.filter((c) => c.kind === "college").slice(0, 12).map((c, i) => <CityCard key={c.id} city={c} index={i % 5} className="w-[64vw] shrink-0 snap-start sm:w-[260px]" />)}
      </div>
    </section>
  );
}

function TheEdit() {
  const picks = useMemo(() => {
    const ids = ["low-lights", "moonlight-sail", "the-apothecary", "marisol", "moonfire-records", "lantern-kayak"];
    return ids.map((id) => placeById(id)!).filter(Boolean);
  }, []);
  const [hero, ...rest] = picks;
  return (
    <section className="py-8 sm:py-12">
      <Container>
        <SectionHeader eyebrow="The Edit · Vol. 12" title={<>This week's <span className="italic text-gradient">obsessions</span></>} to="/discover" linkLabel="Discover more" />
        <div className="grid gap-4 sm:gap-5 lg:grid-cols-4 lg:grid-rows-2">
          <PlaceCard place={hero} size="lg" aspect="aspect-[4/5] sm:aspect-[16/11] lg:aspect-auto lg:h-full" className="lg:col-span-2 lg:row-span-2" />
          {rest.slice(0, 4).map((p, i) => <PlaceCard key={p.id} place={p} index={i + 1} aspect="aspect-[4/5] lg:aspect-[4/4.4]" />)}
        </div>
      </Container>
    </section>
  );
}

function Categories() {
  return (
    <section className="py-20 sm:py-28">
      <Container>
        <SectionHeader eyebrow="Browse" title={<>What's the <span className="italic">mood</span> tonight?</>} />
        <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-6">
          {CATEGORIES.map((c, i) => {
            const count = PLACES.filter((p) => p.category === c.id).length;
            return (
              <motion.div key={c.id} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.05, duration: 0.5 }}>
                <Link to={`/discover?category=${c.id}`} className="group relative flex h-44 flex-col justify-between overflow-hidden rounded-3xl border border-white/[0.07] bg-night-850 p-5 transition hover:-translate-y-1 hover:border-white/20 sm:h-52">
                  <div className="absolute -right-10 -top-10 h-36 w-36 rounded-full opacity-25 blur-2xl transition-opacity duration-500 group-hover:opacity-60" style={{ background: c.color }} />
                  <span className="relative grid h-11 w-11 place-items-center rounded-2xl" style={{ background: `${c.color}22`, color: c.color }}><c.icon className="h-5 w-5" /></span>
                  <div className="relative">
                    <div className="display text-2xl text-white">{c.plural}</div>
                    <div className="mt-1 flex items-center justify-between text-xs text-night-400">
                      <span>{count} places</span>
                      <ArrowUpRight className="h-4 w-4 opacity-0 transition group-hover:opacity-100" style={{ color: c.color }} />
                    </div>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </Container>
    </section>
  );
}

function SurpriseBand() {
  return (
    <section className="py-8">
      <Container>
        <div className="relative overflow-hidden rounded-[32px] border border-white/10 px-6 py-16 sm:px-14 sm:py-20">
          <div className="absolute inset-0 -z-0" style={{ background: "radial-gradient(80% 120% at 0% 0%, #7a2ff0 0%, transparent 55%), radial-gradient(70% 120% at 100% 100%, #ff7a1a 0%, transparent 55%), radial-gradient(60% 80% at 70% 10%, #ff3d8b 0%, transparent 60%), #0c0b11" }} />
          <div className="absolute inset-0 opacity-30 mix-blend-overlay" style={{ backgroundImage: "repeating-linear-gradient(90deg, rgba(255,255,255,0.15) 0 1px, transparent 1px 80px)" }} />
          <div className="relative grid items-center gap-10 lg:grid-cols-[1.3fr_1fr]">
            <div>
              <div className="eyebrow mb-4 text-white/80">Random night generator</div>
              <h2 className="display text-5xl leading-[0.95] text-white sm:text-7xl">Can't decide?<br /><span className="italic">Let the night pick you.</span></h2>
              <p className="mt-5 max-w-lg text-white/80">Pick a city, a vibe and a budget. We'll spin up a complete itinerary, from dinner to last call, in about three seconds.</p>
              <Link to="/surprise" className="btn btn-lg mt-8 bg-white text-night-950 hover:scale-[1.03]"><Dices className="h-5 w-5" /> Surprise me</Link>
            </div>
            <div className="relative mx-auto hidden h-72 w-72 lg:block">
              {[0, 1, 2].map((i) => (
                <motion.div key={i} className="absolute inset-0 rounded-full border border-white/25" animate={{ rotate: i % 2 ? -360 : 360 }} transition={{ repeat: Infinity, duration: 18 + i * 8, ease: "linear" }} style={{ inset: i * 28 }}>
                  <span className="absolute -top-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rounded-full bg-white shadow-[0_0_20px_4px_rgba(255,255,255,0.6)]" />
                </motion.div>
              ))}
              <div className="absolute inset-[84px] grid place-items-center rounded-full bg-black/40 backdrop-blur-md"><Dices className="h-14 w-14 animate-floaty text-white" /></div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}

function Collections() {
  const collections = useMemo(() => [
    { title: "Hidden doors", sub: "Speakeasies and secret rooms", items: PLACES.filter((p) => p.tags.includes("hidden door") || p.kind === "Speakeasy") },
    { title: "Rooms with a view", sub: "Rooftops, decks and skylines", items: PLACES.filter((p) => p.tags.includes("views") && p.category !== "experience").slice(0, 8) },
    { title: "Late & loud", sub: "Open past 2 AM", items: PLACES.filter((p) => p.slot === "late" && (p.category === "music" || p.category === "nightlife")).slice(0, 8) },
    { title: "Big night, small spend", sub: "Under $40 per person", items: PLACES.filter((p) => p.spend > 0 && p.spend <= 40).slice(0, 8) },
  ], []);
  const [active, setActive] = useState(0);
  const col = collections[active];
  return (
    <section className="py-20 sm:py-28">
      <Container>
        <SectionHeader eyebrow="Collections" title={<>Curated by people who <span className="italic">stay out late</span></>} />
        <div className="no-scrollbar -mx-5 mb-8 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:px-0">
          {collections.map((c, i) => (
            <button key={c.title} onClick={() => setActive(i)} className={cn("chip h-11 px-5", i === active && "chip-on")}>
              {c.title} <span className={cn("font-mono text-[11px]", i === active ? "text-night-500" : "text-night-500")}>{c.items.length}</span>
            </button>
          ))}
        </div>
        <AnimatePresence mode="wait">
          <motion.div key={col.title} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.35 }}>
            <p className="mb-5 text-sm text-night-400">{col.sub}</p>
            <div className="no-scrollbar -mx-5 flex snap-x gap-4 overflow-x-auto px-5 pb-2 sm:mx-0 sm:px-0">
              {col.items.map((p, i) => <PlaceCard key={p.id} place={p} index={i} className="w-[78vw] shrink-0 snap-start sm:w-[340px]" />)}
            </div>
          </motion.div>
        </AnimatePresence>
      </Container>
    </section>
  );
}

function PlannerPromo() {
  const night = useStore((s) => s.night);
  const demo = useMemo(() => ["passyunk-pasta", "the-lamplighter", "keystone-room"].map((id, i) => ({ place: placeById(id)!, time: ["19:30", "21:45", "23:30"][i] })), []);
  const hasPlan = night.stops.length > 0;
  const rows = hasPlan ? night.stops.slice(0, 4).map((s) => ({ place: placeById(s.placeId)!, time: s.time })).filter((r) => r.place) : demo;
  const totals = nightTotals(hasPlan ? night : { partySize: 2, stops: demo.map((d) => ({ uid: d.place.id, placeId: d.place.id, time: d.time, note: "" })) });
  const currency = rows[0] ? CITIES.find((c) => c.id === rows[0].place.cityId)?.currency : "$";

  return (
    <section className="py-8">
      <Container>
        <div className="grid items-center gap-12 rounded-[32px] border border-white/[0.07] bg-night-850 p-6 sm:p-12 lg:grid-cols-2">
          <div>
            <div className="eyebrow mb-4 flex items-center gap-2"><Sparkles className="h-3.5 w-3.5 text-ember" /> Night planner</div>
            <h2 className="display text-4xl leading-[1] text-white sm:text-6xl">Build the night, <span className="italic text-night-300">stop by stop.</span></h2>
            <p className="mt-5 max-w-md text-night-300">Add places as you browse, drag them into order, set times and notes, and see exactly what the night will cost before you leave the house.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/planner" className="btn btn-lg btn-volt">{hasPlan ? "Continue your night" : "Start planning"} <ArrowRight className="h-4 w-4" /></Link>
              <Link to="/discover" className="btn btn-lg btn-ghost"><Plus className="h-4 w-4" /> Find stops</Link>
            </div>
          </div>
          <div className="relative rounded-3xl border border-white/[0.07] bg-night-900 p-5 sm:p-7">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <div className="eyebrow">{hasPlan ? "Your night" : "Example night"}</div>
                <div className="display mt-1 text-2xl text-white">{hasPlan ? night.name : "Philly, low-key"}</div>
              </div>
              <div className="text-right">
                <div className="eyebrow">Est. for 2</div>
                <div className="mt-1 font-mono text-xl text-ember-soft">{money(totals.total, currency)}</div>
              </div>
            </div>
            <ol className="relative space-y-4 before:absolute before:bottom-3 before:left-[81px] before:top-3 before:w-px before:bg-gradient-to-b before:from-volt before:to-ember">
              {rows.map(({ place, time }) => (
                <li key={place.id} className="relative flex items-center gap-4">
                  <span className="w-[60px] shrink-0 text-right font-mono text-[11px] text-night-300">{formatTime(time).replace(" ", " ")}</span>
                  <span className="relative z-10 h-3 w-3 shrink-0 rounded-full ring-4 ring-night-900" style={{ background: placeColor(place) }} />
                  <Link to={`/place/${place.id}`} className="flex min-w-0 flex-1 items-center gap-3 rounded-2xl border border-white/[0.06] bg-night-850 p-2 pr-4 transition hover:border-white/15">
                    <SmartImage srcs={placeImages(place, 200)} alt={place.name} color={placeColor(place)} className="h-12 w-12 shrink-0 rounded-xl" />
                    <div className="min-w-0">
                      <div className="truncate text-sm font-medium text-white">{place.name}</div>
                      <div className="flex items-center gap-1 truncate text-xs text-night-400"><MapPin className="h-3 w-3" />{place.neighborhood}</div>
                    </div>
                  </Link>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </Container>
    </section>
  );
}
