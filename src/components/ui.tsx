import { useEffect, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowUpRight, BadgeCheck, FlaskConical, Heart, Star } from "lucide-react";
import type { CategoryId, Place } from "@/types";
import { categoryMeta } from "@/data/categories";
import { cn } from "@/lib/utils";
import { useStore } from "@/store/useStore";
import { useToggleFavorite } from "@/lib/actions";

/* ── Page transition wrapper ── */
export function Page({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <motion.main
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className={cn("min-h-[70vh]", className)}
    >
      {children}
    </motion.main>
  );
}

export function PageLoader() {
  return (
    <div className="grid min-h-[70vh] place-items-center">
      <div className="flex items-center gap-3 text-night-300">
        <span className="h-2 w-2 animate-pulse rounded-full bg-volt" />
        <span className="eyebrow">Loading the night</span>
      </div>
    </div>
  );
}

export function Container({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("mx-auto w-full max-w-[1400px] px-5 sm:px-8 lg:px-12", className)}>{children}</div>;
}

/* ── Logo ── */
export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <span className="relative h-6 w-6">
        <span className="absolute inset-0 rounded-full bg-gradient-to-br from-volt via-neon-pink to-ember" />
        <span className="absolute left-[7px] top-[-3px] h-[22px] w-[22px] rounded-full bg-night-900" />
      </span>
      <span className="text-[13px] font-semibold tracking-[0.34em] text-white">
        AFTER<span className="font-light text-night-300">HOURS</span>
      </span>
    </span>
  );
}

/* ── Image with graceful fallback chain ── */
export function SmartImage({
  srcs, alt, className, imgClassName, label, color = "#a259ff", eager, kenburns,
}: {
  srcs: string[]; alt: string; className?: string; imgClassName?: string; label?: string; color?: string; eager?: boolean; kenburns?: boolean;
}) {
  const [idx, setIdx] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const key = srcs.join("|");
  useEffect(() => { setIdx(0); setLoaded(false); }, [key]);
  const failed = idx >= srcs.length;

  return (
    <div className={cn("relative overflow-hidden bg-night-800", className)}>
      <FallbackArt color={color} label={label ?? alt} visible={failed || !loaded} />
      {!failed && (
        <img
          key={srcs[idx]}
          src={srcs[idx]}
          alt={alt}
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          onLoad={() => setLoaded(true)}
          onError={() => { setLoaded(false); setIdx((i) => i + 1); }}
          className={cn(
            "absolute inset-0 h-full w-full object-cover transition-opacity duration-700",
            loaded ? "opacity-100" : "opacity-0",
            kenburns && "animate-kenburns",
            imgClassName,
          )}
        />
      )}
    </div>
  );
}

function FallbackArt({ color, label, visible }: { color: string; label: string; visible: boolean }) {
  const initials = label.replace(/^The\s+/i, "").split(/\s+/).slice(0, 2).map((w) => w[0]).join("");
  return (
    <div
      aria-hidden
      className={cn("absolute inset-0 transition-opacity duration-700", visible ? "opacity-100" : "opacity-0")}
      style={{
        background: `radial-gradient(120% 90% at 85% 10%, ${color}55 0%, transparent 55%), radial-gradient(90% 80% at 10% 100%, #ff7a1a33 0%, transparent 60%), linear-gradient(160deg, #16151d 0%, #0b0a10 100%)`,
      }}
    >
      <div className="absolute inset-0 opacity-[0.18]" style={{ backgroundImage: "repeating-linear-gradient(115deg, rgba(255,255,255,0.12) 0 1px, transparent 1px 14px)" }} />
      <div className="absolute inset-0 grid place-items-center">
        <span className="display select-none text-[clamp(3rem,10vw,7rem)] italic leading-none text-white/[0.09]">{initials}</span>
      </div>
    </div>
  );
}

/* ── Small atoms ── */
export function PriceTag({ price, className }: { price: number; className?: string }) {
  return (
    <span className={cn("font-mono text-xs tracking-wider", className)} aria-label={`Price level ${price} of 4`}>
      <span className="text-white">{"$".repeat(price)}</span>
      <span className="text-white/25">{"$".repeat(4 - price)}</span>
    </span>
  );
}

export function Rating({ value, reviews, className }: { value: number; reviews?: number; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1 text-xs text-night-200", className)}>
      <Star className="h-3.5 w-3.5 fill-ember text-ember" />
      <span className="font-medium text-white">{value.toFixed(1)}</span>
      {reviews != null && <span className="text-night-400">({reviews.toLocaleString()})</span>}
    </span>
  );
}

export function CategoryBadge({ category, kind, className, solid }: { category: CategoryId; kind?: string; className?: string; solid?: boolean }) {
  const m = categoryMeta(category);
  const Icon = m.icon;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium uppercase tracking-[0.12em]",
        solid ? "text-night-950" : "border border-white/10 bg-black/40 text-white backdrop-blur-md",
        className,
      )}
      style={solid ? { background: m.color } : undefined}
    >
      <Icon className="h-3 w-3" style={solid ? undefined : { color: m.color }} />
      {kind ?? m.label}
    </span>
  );
}

export function FavoriteButton({ placeId, className, size = "md" }: { placeId: string; className?: string; size?: "sm" | "md" | "lg" }) {
  const on = useStore((s) => s.favorites.includes(placeId));
  const toggle = useToggleFavorite();
  const dims = size === "lg" ? "h-12 w-12" : size === "sm" ? "h-8 w-8" : "h-10 w-10";
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={on ? "Remove from saved" : "Save place"}
      onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggle(placeId); }}
      className={cn(
        "group/fav grid shrink-0 place-items-center rounded-full border backdrop-blur-md transition-all active:scale-90",
        on ? "border-neon-pink/40 bg-neon-pink/20" : "border-white/15 bg-black/40 hover:bg-black/60",
        dims, className,
      )}
    >
      <motion.span key={String(on)} initial={{ scale: on ? 0.4 : 1 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 500, damping: 14 }}>
        <Heart className={cn(size === "lg" ? "h-5 w-5" : "h-4 w-4", on ? "fill-neon-pink text-neon-pink" : "text-white group-hover/fav:text-neon-pink")} />
      </motion.span>
    </button>
  );
}

export function SectionHeader({ eyebrow, title, to, linkLabel = "View all", className, children }: {
  eyebrow?: string; title: ReactNode; to?: string; linkLabel?: string; className?: string; children?: ReactNode;
}) {
  return (
    <div className={cn("mb-7 flex flex-wrap items-end justify-between gap-4 sm:mb-9", className)}>
      <div className="max-w-2xl">
        {eyebrow && <div className="eyebrow mb-3 flex items-center gap-2"><span className="h-px w-6 bg-gradient-to-r from-volt to-ember" />{eyebrow}</div>}
        <h2 className="display text-[2rem] leading-[1.02] text-white sm:text-5xl">{title}</h2>
      </div>
      <div className="flex items-center gap-3">
        {children}
        {to && (
          <Link to={to} className="group inline-flex items-center gap-1.5 text-sm text-night-200 hover:text-white">
            {linkLabel}
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
        )}
      </div>
    </div>
  );
}

export function EmptyState({ icon, title, body, children }: { icon: ReactNode; title: string; body: string; children?: ReactNode }) {
  return (
    <div className="relative overflow-hidden rounded-3xl border border-dashed border-white/10 bg-night-850/50 px-6 py-16 text-center">
      <div className="pointer-events-none absolute left-1/2 top-0 h-48 w-96 -translate-x-1/2 rounded-full bg-volt/10 blur-3xl" />
      <div className="relative mx-auto mb-5 grid h-14 w-14 place-items-center rounded-2xl border border-white/10 bg-night-800 text-volt-soft">{icon}</div>
      <h3 className="display relative text-3xl text-white">{title}</h3>
      <p className="relative mx-auto mt-3 max-w-md text-night-300">{body}</p>
      {children && <div className="relative mt-7 flex flex-wrap justify-center gap-3">{children}</div>}
    </div>
  );
}

export function placeColor(p: Place) {
  return categoryMeta(p.category).color;
}

/** Live clock re-render every 30s */
export function useNow(ms = 30000) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => { const t = setInterval(() => setNow(new Date()), ms); return () => clearInterval(t); }, [ms]);
  return now;
}

/** Distinguishes real public places from fictional demo listings. */
export function SourceBadge({ verified, className, compact }: { verified?: boolean; className?: string; compact?: boolean }) {
  return verified ? (
    <span title="A real public place. Coordinates are approximate." className={cn("inline-flex items-center gap-1 rounded-full border border-neon-lime/30 bg-neon-lime/10 px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.12em] text-neon-lime", className)}>
      <BadgeCheck className="h-3 w-3" />{compact ? "Real" : "Real place"}
    </span>
  ) : (
    <span title="Fictional venue created for this demo." className={cn("inline-flex items-center gap-1 rounded-full border border-white/15 bg-black/40 px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.12em] text-night-300 backdrop-blur-md", className)}>
      <FlaskConical className="h-3 w-3" />{compact ? "Demo" : "Demo listing"}
    </span>
  );
}

/** Marks sample accounts, locations and events. */
export function DemoBadge({ label = "Demo", className }: { label?: string; className?: string }) {
  return (
    <span title="Sample data included with the AFTERHOURS demo" className={cn("inline-flex shrink-0 items-center rounded-full border border-white/15 px-1.5 py-px font-mono text-[9px] uppercase tracking-widest text-night-400", className)}>
      {label}
    </span>
  );
}
