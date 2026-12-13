import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowUpRight, Check, Clock, MapPin, Plus } from "lucide-react";
import type { City, Place } from "@/types";
import { cityById } from "@/data/cities";
import { placesInCity } from "@/data/places";
import { placeImages } from "@/lib/images";
import { CityVisual } from "./CityArt";
import { cn, localTime, money } from "@/lib/utils";
import { useAddToNight } from "@/lib/actions";
import { useStore } from "@/store/useStore";
import { CategoryBadge, FavoriteButton, PriceTag, Rating, SmartImage, SourceBadge, placeColor, useNow } from "./ui";

export function AddToNightButton({ placeId, className, compact }: { placeId: string; className?: string; compact?: boolean }) {
  const add = useAddToNight();
  const inNight = useStore((s) => s.night.stops.some((x) => x.placeId === placeId));
  return (
    <button
      type="button"
      onClick={(e) => { e.preventDefault(); e.stopPropagation(); add(placeId); }}
      aria-label={inNight ? "In your night" : "Add to your night"}
      className={cn(
        "btn backdrop-blur-md",
        compact ? "h-10 w-10 border" : "btn-sm",
        inNight ? "border-ember/40 bg-ember/20 text-ember-soft" : compact ? "border-white/15 bg-black/40 text-white hover:bg-white hover:text-night-950" : "bg-white text-night-950 hover:bg-night-100",
        className,
      )}
    >
      {inNight ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
      {!compact && (inNight ? "In your night" : "Add to night")}
    </button>
  );
}

export function PlaceCard({ place, className, aspect = "aspect-[4/5]", showCity = true, index = 0, size = "md" }: {
  place: Place; className?: string; aspect?: string; showCity?: boolean; index?: number; size?: "md" | "lg";
}) {
  const city = cityById(place.cityId);
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.6, delay: Math.min(index, 8) * 0.05, ease: [0.22, 1, 0.36, 1] }}
      className={cn("group relative", className)}
    >
      <Link to={`/place/${place.id}`} className="block overflow-hidden rounded-[22px] bg-night-800 shadow-card ring-1 ring-white/[0.06] transition hover:ring-white/15">
        <div className={cn("relative", aspect)}>
          <SmartImage
            srcs={placeImages(place, size === "lg" ? 1400 : 800)}
            alt={place.name}
            color={placeColor(place)}
            className="absolute inset-0"
            imgClassName="transition-transform duration-[1.2s] ease-out group-hover:scale-[1.06]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-black/0" />
          <div className="absolute inset-x-0 top-0 flex items-start justify-between p-4">
            <CategoryBadge category={place.category} kind={place.kind} />
            <FavoriteButton placeId={place.id} />
          </div>
          <div className="absolute inset-x-0 bottom-0 p-5">
            <div className="mb-2 flex items-center gap-3 text-xs text-night-200">
              <span className="inline-flex min-w-0 items-center gap-1 truncate"><MapPin className="h-3 w-3 shrink-0" />{place.neighborhood}{showCity && city ? ` · ${city.name}` : ""}</span>
              <SourceBadge verified={place.verified} compact />
            </div>
            <h3 className={cn("display leading-[1.02] text-white", size === "lg" ? "text-4xl sm:text-5xl" : "text-[1.7rem]")}>{place.name}</h3>
            <p className={cn("mt-2 line-clamp-2 text-sm leading-snug text-night-200/90", size === "lg" && "max-w-lg sm:text-base")}>{place.short}</p>
            <div className="mt-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <PriceTag price={place.price} />
                <span className="h-3 w-px bg-white/15" />
                <Rating value={place.rating} />
                <span className="hidden text-xs text-night-300 sm:inline">{place.spend ? `~${money(place.spend, city?.currency)}/pp` : "Free"}</span>
              </div>
              <AddToNightButton placeId={place.id} compact className="opacity-100 transition lg:translate-y-1 lg:opacity-0 lg:group-hover:translate-y-0 lg:group-hover:opacity-100" />
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

export function PlaceRow({ place, active, onClick, right, showCity }: { place: Place; active?: boolean; onClick?: () => void; right?: React.ReactNode; showCity?: boolean }) {
  const city = cityById(place.cityId);
  const inner = (
    <>
      <SmartImage srcs={placeImages(place, 300)} alt={place.name} color={placeColor(place)} className="h-[72px] w-[72px] shrink-0 rounded-xl" />
      <div className="min-w-0 flex-1">
        <div className="mb-0.5 flex items-center gap-2 text-[11px] uppercase tracking-[0.12em]" style={{ color: placeColor(place) }}>{place.kind}</div>
        <div className="truncate font-medium text-white">{place.name}</div>
        <div className="mt-1 flex items-center gap-2 text-xs text-night-300">
          <span className="truncate">{place.neighborhood}{showCity && city ? ` · ${city.name}` : ""}</span>
          <span className="text-night-500">•</span>
          <PriceTag price={place.price} />
        </div>
      </div>
      {right}
    </>
  );
  const cls = cn(
    "flex w-full items-center gap-4 rounded-2xl border p-2.5 pr-3 text-left transition",
    active ? "border-volt/50 bg-volt/10" : "border-white/[0.06] bg-night-850/60 hover:border-white/15 hover:bg-night-800",
  );
  return onClick ? <button type="button" onClick={onClick} className={cls}>{inner}</button> : <Link to={`/place/${place.id}`} className={cls}>{inner}</Link>;
}

export function CityCard({ city, className, index = 0 }: { city: City; className?: string; index?: number }) {
  const now = useNow();
  const count = placesInCity(city.id).length;
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6, delay: index * 0.07, ease: [0.22, 1, 0.36, 1] }}
      className={cn("group", className)}
    >
      <Link to={`/city/${city.id}`} className="relative block aspect-[3/4] overflow-hidden rounded-[26px] ring-1 ring-white/[0.07]">
        <CityVisual city={city} w={900} className="absolute inset-0" imgClassName="transition-transform duration-[1.4s] ease-out group-hover:scale-110" showLabel={false} />
        <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/20 to-black/30" />
        <div className="absolute inset-x-0 top-0 flex items-center justify-between p-5">
          <span className="max-w-[60%] truncate rounded-full border border-white/15 bg-black/30 px-2.5 py-1 font-mono text-[11px] tracking-widest text-white backdrop-blur-md">{city.university ? city.university.short.toUpperCase() : city.short}</span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/30 px-2.5 py-1 font-mono text-[11px] text-white backdrop-blur-md">
            <Clock className="h-3 w-3" />{localTime(city.timezone, now)}
          </span>
        </div>
        <div className="absolute inset-x-0 bottom-0 p-6">
          <div className="mb-3 h-px w-10 transition-all duration-500 group-hover:w-20" style={{ background: city.accent }} />
          <h3 className="display text-4xl leading-none text-white sm:text-[2.6rem]">{city.name}</h3>
          <p className="mt-2 line-clamp-2 text-sm text-night-200">{city.tagline}</p>
          {city.state && <p className="mt-1 text-xs text-night-400">{city.state}{city.university ? ` · ${city.university.mascot}` : ""}</p>}
          <div className="mt-5 flex items-center justify-between text-xs text-night-300">
            <span>{count} curated places</span>
            <span className="grid h-9 w-9 place-items-center rounded-full bg-white text-night-950 transition-transform duration-300 group-hover:rotate-45"><ArrowUpRight className="h-4 w-4" /></span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
