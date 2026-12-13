import { useMemo } from "react";
import type { City } from "@/types";
import { cityImages } from "@/lib/images";
import { cn } from "@/lib/utils";
import { SmartImage } from "./ui";

function rng(seed: string) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  return () => {
    h ^= h << 13; h ^= h >>> 17; h ^= h << 5;
    return ((h >>> 0) % 10000) / 10000;
  };
}

/** Deterministic night-skyline poster in the city's (or university's) colors. */
export function CityArt({ city, className, showLabel = true }: { city: City; className?: string; showLabel?: boolean }) {
  const art = useMemo(() => {
    const r = rng(city.id);
    const [c1, c2] = city.university?.colors ?? [city.accent, "#ff7a1a"];
    const primary = isDark(c1) ? city.accent : c1;
    const secondary = isDark(c2) || c2.toLowerCase() === "#ffffff" ? "#ff7a1a" : c2;
    const back: string[] = [];
    const front: string[] = [];
    const windows: { x: number; y: number }[] = [];
    let x = -10;
    while (x < 810) {
      const w = 26 + r() * 50;
      const h = 60 + r() * (city.kind === "major" ? 240 : 120);
      back.push(`M${x},420 L${x},${420 - h} L${x + w},${420 - h} L${x + w},420 Z`);
      x += w + r() * 6;
    }
    x = -20;
    while (x < 820) {
      const w = 34 + r() * 70;
      const h = 40 + r() * (city.kind === "major" ? 190 : 90);
      const spire = r() > 0.82;
      front.push(spire
        ? `M${x},420 L${x},${420 - h} L${x + w / 2},${420 - h - 40} L${x + w},${420 - h} L${x + w},420 Z`
        : `M${x},420 L${x},${420 - h} L${x + w},${420 - h} L${x + w},420 Z`);
      for (let i = 0; i < 4; i++) if (r() > 0.45) windows.push({ x: x + 6 + r() * (w - 12), y: 420 - 10 - r() * (h - 20) });
      x += w + 2 + r() * 10;
    }
    const stars = Array.from({ length: 60 }, () => ({ x: r() * 800, y: r() * 240, s: r() * 1.4 + 0.3, o: r() * 0.7 + 0.2 }));
    const moon = { x: 520 + r() * 220, y: 70 + r() * 60 };
    return { primary, secondary, back, front, windows, stars, moon };
  }, [city]);

  return (
    <div className={cn("relative overflow-hidden bg-night-900", className)} aria-label={`${city.name} illustration`} role="img">
      <svg viewBox="0 0 800 420" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 h-full w-full">
        <defs>
          <linearGradient id={`sky-${city.id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#07060a" />
            <stop offset="0.55" stopColor={art.primary} stopOpacity="0.28" />
            <stop offset="1" stopColor={art.secondary} stopOpacity="0.45" />
          </linearGradient>
          <radialGradient id={`moon-${city.id}`}>
            <stop offset="0" stopColor="#fff" stopOpacity="0.95" />
            <stop offset="0.35" stopColor={art.primary} stopOpacity="0.35" />
            <stop offset="1" stopColor={art.primary} stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="800" height="420" fill={`url(#sky-${city.id})`} />
        {art.stars.map((s, i) => <circle key={i} cx={s.x} cy={s.y} r={s.s} fill="#fff" opacity={s.o} />)}
        <circle cx={art.moon.x} cy={art.moon.y} r="90" fill={`url(#moon-${city.id})`} />
        <circle cx={art.moon.x} cy={art.moon.y} r="18" fill="#fff" opacity="0.92" />
        <path d={art.back.join(" ")} fill={art.primary} opacity="0.22" />
        <path d={art.front.join(" ")} fill="#0b0a10" opacity="0.96" />
        {art.windows.map((w, i) => <rect key={i} x={w.x} y={w.y} width="3" height="4" fill={i % 3 ? art.secondary : "#ffe9b0"} opacity="0.85" />)}
      </svg>
      <div className="absolute inset-0 opacity-[0.12]" style={{ backgroundImage: "repeating-linear-gradient(0deg, rgba(255,255,255,0.15) 0 1px, transparent 1px 4px)" }} />
      {showLabel && (
        <div className="pointer-events-none absolute right-4 top-4 rounded-full border border-white/10 bg-black/30 px-2 py-0.5 font-mono text-[9px] uppercase tracking-widest text-white/50 backdrop-blur-sm">
          Illustration
        </div>
      )}
    </div>
  );
}

function isDark(hex: string) {
  const n = parseInt(hex.replace("#", ""), 16);
  const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b < 70;
}

/** Photo when we have one, generated poster art otherwise. */
export function CityVisual({ city, w = 1200, className, imgClassName, kenburns, eager, showLabel }: {
  city: City; w?: number; className?: string; imgClassName?: string; kenburns?: boolean; eager?: boolean; showLabel?: boolean;
}) {
  const srcs = cityImages(city.id, w);
  if (!srcs.length) return <CityArt city={city} className={className} showLabel={showLabel} />;
  return <SmartImage srcs={srcs} alt={city.name} color={city.accent} className={className} imgClassName={imgClassName} kenburns={kenburns} eager={eager} />;
}
