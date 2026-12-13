import { useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, CalendarDays, Dices, Heart, MoonStar, Trash2, Users } from "lucide-react";
import type { Night } from "@/types";
import { CITIES, cityById } from "@/data/cities";
import { placeById } from "@/data/places";
import { placeImages } from "@/lib/images";
import { cn, formatDate, formatTime, money, nightTotals } from "@/lib/utils";
import { useStore, useUI } from "@/store/useStore";
import { PlaceCard, PlaceRow } from "@/components/cards";
import { Container, EmptyState, Page, SmartImage, placeColor } from "@/components/ui";

export default function Saved() {
  const [params, setParams] = useSearchParams();
  const tab = params.get("tab") === "nights" ? "nights" : "places";
  const favCount = useStore((s) => s.favorites.length);
  const nightCount = useStore((s) => s.savedNights.length);

  return (
    <Page className="pt-28 lg:pt-36">
      <Container>
        <div className="eyebrow mb-4 flex items-center gap-2"><Heart className="h-3.5 w-3.5 fill-neon-pink text-neon-pink" />Your collection</div>
        <h1 className="display text-[clamp(3rem,8vw,6.5rem)] font-light leading-[0.9] tracking-tightest text-white">Saved for <span className="italic text-gradient">later.</span></h1>
        <div className="mt-10 inline-flex rounded-full border border-white/[0.08] bg-night-850 p-1" role="tablist">
          {([["places", `Places`, favCount], ["nights", `Nights`, nightCount]] as const).map(([id, label, n]) => (
            <button key={id} role="tab" aria-selected={tab === id} onClick={() => setParams(id === "places" ? {} : { tab: id }, { replace: true })} className={cn("relative h-11 rounded-full px-6 text-sm transition", tab === id ? "text-night-950" : "text-night-300 hover:text-white")}>
              {tab === id && <motion.span layoutId="saved-tab" className="absolute inset-0 rounded-full bg-white" transition={{ type: "spring", stiffness: 400, damping: 32 }} />}
              <span className="relative">{label} <span className="ml-1 font-mono text-xs opacity-60">{n}</span></span>
            </button>
          ))}
        </div>
        <div className="mt-10">
          <AnimatePresence mode="wait">
            <motion.div key={tab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
              {tab === "places" ? <SavedPlaces /> : <SavedNights />}
            </motion.div>
          </AnimatePresence>
        </div>
        <Recent />
      </Container>
    </Page>
  );
}

function SavedPlaces() {
  const favorites = useStore((s) => s.favorites);
  const [city, setCity] = useState<string | null>(null);
  const places = useMemo(() => favorites.map((id) => placeById(id)).filter(Boolean) as NonNullable<ReturnType<typeof placeById>>[], [favorites]);
  const cities = CITIES.filter((c) => places.some((p) => p.cityId === c.id));
  const shown = city ? places.filter((p) => p.cityId === city) : places;

  if (!places.length)
    return (
      <EmptyState icon={<Heart className="h-6 w-6" />} title="Nothing saved yet" body="Tap the heart on any place to keep it here. Your collection is stored on this device.">
        <Link to="/discover" className="btn btn-md btn-primary">Start discovering</Link>
      </EmptyState>
    );

  return (
    <div>
      {cities.length > 1 && (
        <div className="no-scrollbar -mx-5 mb-8 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:px-0">
          <button onClick={() => setCity(null)} className={cn("chip", !city && "chip-on")}>All <span className="font-mono text-[11px] opacity-60">{places.length}</span></button>
          {cities.map((c) => (
            <button key={c.id} onClick={() => setCity(c.id)} className={cn("chip", city === c.id && "chip-on")}>{c.name} <span className="font-mono text-[11px] opacity-60">{places.filter((p) => p.cityId === c.id).length}</span></button>
          ))}
        </div>
      )}
      <motion.div layout className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        <AnimatePresence mode="popLayout">
          {shown.map((p, i) => (
            <motion.div key={p.id} layout initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} transition={{ duration: 0.3 }}>
              <PlaceCard place={p} index={i % 4} />
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}

function SavedNights() {
  const nights = useStore((s) => s.savedNights);
  if (!nights.length)
    return (
      <EmptyState icon={<MoonStar className="h-6 w-6" />} title="No saved nights" body="Build a night in the planner or roll one with Surprise Me, then save it to come back to it later.">
        <Link to="/planner" className="btn btn-md btn-primary">Open planner</Link>
        <Link to="/surprise" className="btn btn-md btn-ember"><Dices className="h-4 w-4" />Surprise me</Link>
      </EmptyState>
    );
  return (
    <div className="grid gap-5 md:grid-cols-2">
      <AnimatePresence>
        {nights.map((n) => <NightCard key={n.id} night={n} />)}
      </AnimatePresence>
    </div>
  );
}

function NightCard({ night }: { night: Night }) {
  const navigate = useNavigate();
  const { loadNight, deleteSavedNight } = useStore.getState();
  const current = useStore((s) => s.night);
  const { ask, toast } = useUI();
  const city = cityById(night.cityId);
  const totals = nightTotals(night);
  const places = night.stops.map((s) => ({ s, p: placeById(s.placeId) })).filter((x) => x.p);
  const lead = places[0]?.p;

  const open = () => {
    const go = () => { loadNight(night); navigate("/planner"); };
    if (current.stops.length && current.id !== night.id) ask({ title: "Open this night?", body: "It will replace the night currently in your planner. Save that one first if you want to keep it.", confirmLabel: "Open night", onConfirm: go });
    else go();
  };

  return (
    <motion.article layout initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }} className="group overflow-hidden rounded-[28px] border border-white/[0.07] bg-night-850">
      <div className="relative h-44">
        {lead && <SmartImage srcs={placeImages(lead, 900)} alt={night.name} color={placeColor(lead)} className="absolute inset-0" imgClassName="transition-transform duration-1000 group-hover:scale-105" />}
        <div className="absolute inset-0 bg-gradient-to-t from-night-850 via-night-850/40 to-transparent" />
        <div className="absolute bottom-4 left-5 right-5">
          <div className="eyebrow text-night-200">{city?.name}</div>
          <h3 className="display mt-1 truncate text-3xl text-white">{night.name}</h3>
        </div>
      </div>
      <div className="p-5 pt-3">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-night-400">
          <span className="inline-flex items-center gap-1"><CalendarDays className="h-3.5 w-3.5" />{formatDate(night.date)}</span>
          <span className="inline-flex items-center gap-1"><Users className="h-3.5 w-3.5" />{night.partySize}</span>
          <span className="font-mono text-ember-soft">{money(totals.total, city?.currency)}</span>
        </div>
        <ol className="mt-4 space-y-1.5">
          {places.slice(0, 5).map(({ s, p }) => (
            <li key={s.uid} className="flex items-center gap-3 text-sm">
              <span className="w-16 shrink-0 font-mono text-[11px] text-night-500">{formatTime(s.time)}</span>
              <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: placeColor(p!) }} />
              <span className="truncate text-night-100">{p!.name}</span>
            </li>
          ))}
        </ol>
        <div className="mt-5 flex gap-2">
          <button onClick={open} className="btn btn-md btn-primary flex-1">Open in planner <ArrowRight className="h-4 w-4" /></button>
          <button
            onClick={() => ask({ title: "Delete this night?", body: `“${night.name}” will be removed from your saved nights.`, confirmLabel: "Delete", onConfirm: () => { deleteSavedNight(night.id); toast({ title: "Night deleted", tone: "neutral" }); } })}
            aria-label="Delete night"
            className="btn btn-md btn-ghost w-11 px-0 hover:!border-red-500/40 hover:!text-red-300"
          ><Trash2 className="h-4 w-4" /></button>
        </div>
      </div>
    </motion.article>
  );
}

function Recent() {
  const recent = useStore((s) => s.recent);
  const places = recent.map((id) => placeById(id)).filter(Boolean).slice(0, 6) as NonNullable<ReturnType<typeof placeById>>[];
  if (!places.length) return null;
  return (
    <section className="mt-20">
      <div className="eyebrow mb-2">History</div>
      <h2 className="display mb-6 text-3xl text-white">Recently viewed</h2>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {places.map((p) => <PlaceRow key={p.id} place={p} showCity />)}
      </div>
    </section>
  );
}
