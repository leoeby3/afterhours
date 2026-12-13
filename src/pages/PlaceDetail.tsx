import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, Clock, Hourglass, Lightbulb, MapPin, Navigation, Share2, Sunset, Wallet } from "lucide-react";
import { cityById } from "@/data/cities";
import { PLACES, placeById } from "@/data/places";
import { VIBES, categoryMeta } from "@/data/categories";
import { placeImages } from "@/lib/images";
import { cn, formatDuration, money } from "@/lib/utils";
import { useStore, useUI } from "@/store/useStore";
import { AddToNightButton, PlaceCard } from "@/components/cards";
import { MapView } from "@/components/MapView";
import { CategoryBadge, Container, FavoriteButton, Page, PriceTag, Rating, SectionHeader, SmartImage, SourceBadge, placeColor } from "@/components/ui";
import { PlaceSocial } from "@/components/PlaceSocial";
import NotFound from "./NotFound";

const SLOT_LABEL = { early: "Early evening", prime: "Prime time (9–11 PM)", late: "Late night" } as const;

export default function PlaceDetail() {
  const { placeId } = useParams();
  const place = placeById(placeId);
  const [img, setImg] = useState(0);
  const pushRecent = useStore((s) => s.pushRecent);
  const toast = useUI((s) => s.toast);

  useEffect(() => { setImg(0); if (place) pushRecent(place.id); }, [place, pushRecent]);

  const related = useMemo(() => {
    if (!place) return { nearby: [], similar: [] };
    const dist = (a: [number, number], b: [number, number]) => Math.hypot(a[0] - b[0], a[1] - b[1]);
    const nearby = PLACES.filter((p) => p.cityId === place.cityId && p.id !== place.id).sort((a, b) => dist(a.coords, place.coords) - dist(b.coords, place.coords)).slice(0, 4);
    const similar = PLACES.filter((p) => p.category === place.category && p.cityId !== place.cityId).sort((a, b) => b.rating - a.rating).slice(0, 4);
    return { nearby, similar };
  }, [place]);

  if (!place) return <NotFound />;
  const city = cityById(place.cityId)!;
  const meta = categoryMeta(place.category);
  const images = placeImages(place, 1800);
  const color = placeColor(place);
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${place.coords[0]},${place.coords[1]}`)}`;

  async function share() {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title: place!.name, text: place!.short, url });
      else { await navigator.clipboard.writeText(url); toast({ title: "Link copied", body: place!.name, tone: "neutral" }); }
    } catch { /* user cancelled */ }
  }

  return (
    <Page>
      {/* Hero gallery */}
      <section className="relative isolate h-[78svh] min-h-[520px] overflow-hidden">
        <AnimatePresence initial={false}>
          <motion.div key={img} className="absolute inset-0 -z-10" initial={{ opacity: 0, scale: 1.04 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.9 }}>
            <SmartImage srcs={[...images.slice(img), ...images.slice(0, img)]} alt={place.name} color={color} className="absolute inset-0" eager />
          </motion.div>
        </AnimatePresence>
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-night-900 via-night-900/30 to-black/50" />
        <div className="absolute -bottom-40 right-0 -z-10 h-96 w-[600px] rounded-full blur-[140px]" style={{ background: `${color}40` }} />

        <Container className="flex h-full flex-col justify-end pb-10">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}>
            <nav className="mb-6 flex items-center gap-2 text-xs text-night-300" aria-label="Breadcrumb">
              <Link to={`/city/${city.id}`} className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/30 px-3 py-1.5 backdrop-blur-md hover:text-white"><ArrowLeft className="h-3.5 w-3.5" />{city.name}</Link>
              <span>/</span><Link to={`/discover?category=${place.category}`} className="hover:text-white">{meta.plural}</Link>
            </nav>
            <div className="flex flex-wrap items-end justify-between gap-8">
              <div className="max-w-3xl">
                <div className="flex flex-wrap items-center gap-2"><CategoryBadge category={place.category} kind={place.kind} solid /><SourceBadge verified={place.verified} /></div>
                <h1 className="display mt-4 text-[clamp(3rem,9vw,7.5rem)] font-light leading-[0.88] tracking-tightest text-white">{place.name}</h1>
                <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-night-200">
                  <span className="inline-flex items-center gap-1.5"><MapPin className="h-4 w-4" />{place.neighborhood}, {city.name}</span>
                  <PriceTag price={place.price} className="text-sm" />
                  <Rating value={place.rating} reviews={place.reviews} className="text-sm" />
                </div>
              </div>
              {images.length > 1 && (
                <div className="flex gap-2">
                  {images.slice(0, 4).map((src, i) => (
                    <button key={src} onClick={() => setImg(i)} aria-label={`Photo ${i + 1}`} className={cn("relative h-14 w-14 overflow-hidden rounded-xl ring-2 transition sm:h-16 sm:w-20", i === img ? "ring-white" : "ring-transparent opacity-60 hover:opacity-100")}>
                      <SmartImage srcs={[src.replace("w=1800", "w=240")]} alt="" color={color} className="absolute inset-0" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </Container>
      </section>

      {/* Sticky action bar */}
      <div className="sticky top-16 z-30 border-y border-white/[0.06] bg-night-900/85 backdrop-blur-2xl lg:top-[72px]">
        <Container className="flex h-16 items-center justify-between gap-3">
          <div className="hidden min-w-0 items-center gap-3 sm:flex">
            <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: color }} />
            <span className="truncate font-medium text-white">{place.name}</span>
            <span className="truncate text-sm text-night-400">~{money(place.spend, city.currency)} per person</span>
          </div>
          <div className="flex w-full items-center gap-2 sm:w-auto">
            <FavoriteButton placeId={place.id} />
            <button onClick={share} aria-label="Share" className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/15 bg-white/[0.04] hover:bg-white/10"><Share2 className="h-4 w-4" /></button>
            <AddToNightButton placeId={place.id} className="btn-md h-10 flex-1 sm:flex-none" />
          </div>
        </Container>
      </div>

      {/* Body */}
      <Container className="grid gap-12 py-14 lg:grid-cols-[1fr_400px] lg:py-20">
        <article>
          <p className="display text-3xl leading-[1.2] text-white sm:text-4xl">{place.short}</p>
          <p className="mt-8 text-lg leading-relaxed text-night-200">{place.story}</p>

          <div className="relative mt-10 overflow-hidden rounded-3xl border border-ember/20 bg-gradient-to-br from-ember/10 to-transparent p-6 sm:p-8">
            <div className="eyebrow mb-3 flex items-center gap-2 text-ember-soft"><Lightbulb className="h-4 w-4" /> Insider tip</div>
            <p className="display text-xl italic leading-snug text-white sm:text-2xl">“{place.tip}”</p>
          </div>

          <div className="mt-10 grid gap-8 sm:grid-cols-2">
            <div>
              <div className="eyebrow mb-3">Good for</div>
              <div className="flex flex-wrap gap-2">
                {place.vibes.map((v) => { const m = VIBES.find((x) => x.id === v)!; return <Link key={v} to={`/discover?vibe=${v}&city=${city.id}`} className="chip"><span>{m.emoji}</span>{m.label}</Link>; })}
              </div>
            </div>
            <div>
              <div className="eyebrow mb-3">Tags</div>
              <div className="flex flex-wrap gap-2">
                {place.tags.map((t) => <Link key={t} to={`/discover?q=${encodeURIComponent(t)}`} className="chip">#{t}</Link>)}
              </div>
            </div>
          </div>
        </article>

        <aside className="space-y-4 lg:sticky lg:top-40 lg:self-start">
          <PlaceSocial place={place} />
          <div className="rounded-3xl border border-white/[0.07] bg-night-850 p-6">
            <dl className="space-y-5">
              <Info icon={MapPin} k="Address" v={place.address} />
              <Info icon={Clock} k="Hours" v={place.hours} />
              <Info icon={Wallet} k="Estimated spend" v={<span>{money(place.spend, city.currency)} <span className="text-night-400">per person</span> · <PriceTag price={place.price} /></span>} />
              <Info icon={Hourglass} k="Time to spend" v={formatDuration(place.duration)} />
              <Info icon={Sunset} k="Best time" v={SLOT_LABEL[place.slot]} />
            </dl>
          </div>
          <div className="relative h-64 overflow-hidden rounded-3xl border border-white/[0.07]">
            <MapView places={[place]} activeId={place.id} center={place.coords} zoom={15} viewKey={place.id} className="h-full w-full" scrollWheel={false} />
            <a href={mapsUrl} target="_blank" rel="noreferrer" className="btn btn-sm absolute bottom-3 left-3 z-[500] bg-white text-night-950 hover:bg-night-100"><Navigation className="h-4 w-4" />Directions</a>
          </div>
          <Link to={`/map?city=${city.id}&place=${place.id}`} className="btn btn-md btn-ghost w-full">See what's nearby on the map</Link>
        </aside>
      </Container>

      {/* Related */}
      <Container className="pb-10">
        <SectionHeader eyebrow={`Nearby in ${city.name}`} title={<>Make a night <span className="italic">of it</span></>} to={`/city/${city.id}`} linkLabel={`More in ${city.short}`} />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {related.nearby.map((p, i) => <PlaceCard key={p.id} place={p} index={i} showCity={false} />)}
        </div>
      </Container>
      <Container className="py-16">
        <SectionHeader eyebrow={`More ${meta.plural.toLowerCase()}`} title={<>If you like this, <span className="italic">try these</span></>} to={`/discover?category=${place.category}`} />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {related.similar.map((p, i) => <PlaceCard key={p.id} place={p} index={i} />)}
        </div>
      </Container>
    </Page>
  );
}

function Info({ icon: Icon, k, v }: { icon: typeof MapPin; k: string; v: React.ReactNode }) {
  return (
    <div className="flex gap-4">
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white/[0.05] text-night-300"><Icon className="h-4 w-4" /></span>
      <div className="min-w-0">
        <dt className="text-xs text-night-400">{k}</dt>
        <dd className="mt-0.5 text-sm text-white">{v}</dd>
      </div>
    </div>
  );
}
