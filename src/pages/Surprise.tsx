import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, BookmarkPlus, Dices, Lock, LockOpen, MapPin, RefreshCw, Shuffle, Sparkles } from "lucide-react";
import type { Night, Place, Price, VibeId } from "@/types";
import { CITIES, cityById } from "@/data/cities";
import { CityPicker } from "@/components/CityPicker";
import { VIBES, categoryMeta } from "@/data/categories";
import { generateNight, nightName, reelPool, scheduleStops, slotLabels, type GeneratedStop } from "@/lib/generator";
import { placeImages } from "@/lib/images";
import { cn, formatDuration, formatTime, money, nightTotals, todayISO, uid } from "@/lib/utils";
import { useStore, useUI } from "@/store/useStore";
import { useSocial } from "@/store/social";
import { Container, Page, PriceTag, Rating, SmartImage, placeColor } from "@/components/ui";

type Count = 3 | 4 | 5;

export default function Surprise() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [cityId, setCityId] = useState(cityById(params.get("city"))?.id ?? CITIES[Math.floor(Math.random() * CITIES.length)].id);
  const [vibe, setVibe] = useState<VibeId | null>(null);
  const [budget, setBudget] = useState<Price>(3);
  const [count, setCount] = useState<Count>(4);

  const [result, setResult] = useState<GeneratedStop[] | null>(null);
  const [spinning, setSpinning] = useState<boolean[]>([]);
  const [held, setHeld] = useState<boolean[]>([]);
  const [name, setName] = useState("");
  const [celebrate, setCelebrate] = useState(0);
  const timers = useRef<number[]>([]);
  const resultsRef = useRef<HTMLDivElement>(null);

  const { loadNight, saveNight } = useStore.getState();
  const currentStops = useStore((s) => s.night.stops.length);
  const { toast, ask } = useUI();
  const city = cityById(cityId)!;
  const anySpinning = spinning.some(Boolean);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  function spin(only?: number) {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    const sameShape = result && result.length === count && result[0] && result[0].place.cityId === cityId;
    const keep = Array.from({ length: count }, (_, i) => {
      if (!sameShape) return null;
      if (only != null) return i === only ? null : result![i].place;
      return held[i] ? result![i].place : null;
    });
    const next = generateNight({ cityId, vibe, budget, stops: count }, keep);
    const spinMask = next.map((_, i) => keep[i] == null);
    if (!sameShape) { setHeld(Array(count).fill(false)); setName(nightName(cityId)); }
    else if (only == null) setName(nightName(cityId));
    setResult(next);
    setSpinning(spinMask);
    let order = 0;
    spinMask.forEach((on, i) => {
      if (!on) return;
      const delay = 900 + order++ * 420;
      timers.current.push(window.setTimeout(() => setSpinning((s) => s.map((v, j) => (j === i ? false : v))), delay));
    });
    const end = 900 + Math.max(0, order - 1) * 420 + 150;
    timers.current.push(window.setTimeout(() => setCelebrate((c) => c + 1), end));
    if (only == null) setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
  }

  const night: Night | null = useMemo(() => {
    if (!result) return null;
    return {
      id: uid(), name, cityId, date: todayISO(), partySize: 2,
      stops: scheduleStops(count, result.map((r) => r.place)), createdAt: Date.now(), updatedAt: Date.now(),
    };
  }, [result, name, cityId, count]);
  const totals = night ? nightTotals(night) : null;

  function adopt() {
    if (!night) return;
    const go = () => { loadNight(night); toast({ title: "It's your night now", body: `${night.name} is in the planner`, tone: "ember" }); navigate("/planner"); };
    if (currentStops > 0) ask({ title: "Replace your current night?", body: "Your planner already has stops. This surprise night will replace them. Save the current one first if you want to keep it.", confirmLabel: "Replace", onConfirm: go });
    else go();
  }
  function save() {
    if (!night) return;
    const prev = useStore.getState().night;
    loadNight(night);
    const saved = saveNight();
    if (saved) useSocial.getState().logPlan(saved);
    loadNight(prev);
    toast({ title: "Night saved", body: night.name, tone: "volt", action: { label: "View", to: "/saved?tab=nights" } });
  }

  return (
    <Page className="pt-24 lg:pt-32">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[700px] bg-[radial-gradient(50%_60%_at_50%_0%,rgba(162,89,255,0.25),transparent_70%),radial-gradient(30%_40%_at_80%_30%,rgba(255,122,26,0.15),transparent_70%)]" />
      <Container className="relative">
        <div className="mx-auto max-w-3xl text-center">
          <div className="eyebrow mb-5 inline-flex items-center gap-2"><Sparkles className="h-3.5 w-3.5 text-ember" />Random night generator</div>
          <h1 className="display text-[clamp(3.4rem,10vw,8rem)] font-light leading-[0.88] tracking-tightest text-white">Surprise <span className="italic text-gradient">me.</span></h1>
          <p className="mx-auto mt-5 max-w-lg text-lg text-night-300">Set the dials, hit the button, and we'll roll a complete night out. Hold the stops you love and re-spin the rest.</p>
        </div>

        {/* Controls */}
        <div className="mx-auto mt-12 max-w-4xl rounded-[32px] border border-white/[0.08] bg-night-850/80 p-5 backdrop-blur-xl sm:p-8">
          <div className="grid gap-7 md:grid-cols-2">
            <Control label="City">
              <CityPicker value={cityId} onChange={(id) => id && setCityId(id)} className="w-full" />
              <button onClick={() => setCityId(CITIES[Math.floor(Math.random() * CITIES.length)].id)} className="chip"><Shuffle className="h-3.5 w-3.5" />Random city</button>
            </Control>
            <Control label="Vibe">
              <button onClick={() => setVibe(null)} className={cn("chip", !vibe && "chip-on")}>Anything</button>
              {VIBES.map((v) => <button key={v.id} onClick={() => setVibe(v.id)} className={cn("chip", vibe === v.id && "chip-on")}><span>{v.emoji}</span>{v.label}</button>)}
            </Control>
            <Control label="Max budget per stop">
              {([1, 2, 3, 4] as Price[]).map((b) => (
                <button key={b} onClick={() => setBudget(b)} className={cn("chip min-w-[64px] justify-center font-mono", budget === b && "chip-on")}>{"$".repeat(b)}</button>
              ))}
            </Control>
            <Control label="Number of stops">
              {([3, 4, 5] as Count[]).map((n) => (
                <button key={n} onClick={() => setCount(n)} className={cn("chip min-w-[64px] justify-center", count === n && "chip-on")}>{n} stops</button>
              ))}
            </Control>
          </div>

          <div className="mt-10 flex justify-center">
            <SpinButton onClick={() => spin()} spinning={anySpinning} again={!!result} />
          </div>
        </div>

        {/* Results */}
        <div ref={resultsRef} className="scroll-mt-24">
          <AnimatePresence>
            {result && (
              <motion.section initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="relative mx-auto mt-16 max-w-4xl">
                <Confetti fire={celebrate} />
                <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <div className="eyebrow">{city.name} · {formatTime(night!.stops[0].time)} onward</div>
                    <motion.h2 key={name} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="display mt-2 text-4xl text-white sm:text-5xl">{anySpinning ? <span className="text-night-500">Rolling…</span> : name}</motion.h2>
                  </div>
                  {totals && !anySpinning && (
                    <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-right">
                      <div className="eyebrow">Est. for two</div>
                      <div className="display text-4xl text-ember-soft">{money(totals.total, city.currency)}</div>
                      <div className="text-xs text-night-400">{formatDuration(totals.span)} of night</div>
                    </motion.div>
                  )}
                </div>

                <ol className="space-y-3">
                  {result.map((r, i) => (
                    <Reel
                      key={i}
                      index={i}
                      label={slotLabels(count)[i]}
                      time={night!.stops[i].time}
                      place={r.place}
                      spinning={!!spinning[i]}
                      held={!!held[i]}
                      onHold={() => setHeld((h) => h.map((v, j) => (j === i ? !v : v)))}
                      onReroll={() => spin(i)}
                      disabled={anySpinning}
                      currency={city.currency}
                    />
                  ))}
                </ol>

                <AnimatePresence>
                  {!anySpinning && (
                    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ delay: 0.15 }} className="mt-8 flex flex-col gap-3 sm:flex-row">
                      <button onClick={adopt} className="btn btn-lg btn-ember flex-1">Make it my night <ArrowRight className="h-5 w-5" /></button>
                      <button onClick={save} className="btn btn-lg btn-ghost"><BookmarkPlus className="h-5 w-5" />Save</button>
                      <button onClick={() => spin()} className="btn btn-lg btn-ghost"><RefreshCw className="h-5 w-5" />Spin {held.some(Boolean) ? "the rest" : "again"}</button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.section>
            )}
          </AnimatePresence>
        </div>
      </Container>
    </Page>
  );
}

function Control({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="eyebrow mb-3">{label}</div>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

function SpinButton({ onClick, spinning, again }: { onClick: () => void; spinning: boolean; again: boolean }) {
  return (
    <motion.button
      onClick={onClick}
      disabled={spinning}
      whileHover={{ scale: 1.04 }}
      whileTap={{ scale: 0.94 }}
      className="group relative grid h-44 w-44 place-items-center rounded-full disabled:cursor-wait sm:h-52 sm:w-52"
      aria-label="Surprise me"
    >
      <motion.span
        className="absolute inset-0 rounded-full"
        style={{ background: "conic-gradient(from 0deg, #a259ff, #ff3d8b, #ff7a1a, #ffd166, #a259ff)" }}
        animate={{ rotate: 360 }}
        transition={{ repeat: Infinity, duration: spinning ? 0.8 : 6, ease: "linear" }}
      />
      <span className="absolute inset-0 rounded-full opacity-60 blur-2xl transition group-hover:opacity-90" style={{ background: "conic-gradient(from 0deg, #a259ff, #ff3d8b, #ff7a1a, #a259ff)" }} />
      <span className="absolute inset-[6px] rounded-full bg-night-900" />
      <span className="absolute inset-[6px] rounded-full bg-[radial-gradient(circle_at_50%_30%,rgba(162,89,255,0.35),transparent_65%)]" />
      <span className="relative flex flex-col items-center gap-2">
        <motion.span animate={spinning ? { rotate: [0, 180, 360] } : { rotate: 0 }} transition={spinning ? { repeat: Infinity, duration: 0.6, ease: "linear" } : {}}>
          <Dices className="h-10 w-10 text-white" />
        </motion.span>
        <span className="text-sm font-semibold tracking-[0.24em] text-white">{spinning ? "ROLLING" : again ? "SPIN AGAIN" : "SURPRISE ME"}</span>
      </span>
    </motion.button>
  );
}

function Reel({ index, label, time, place, spinning, held, onHold, onReroll, disabled, currency }: {
  index: number; label: string; time: string; place: Place; spinning: boolean; held: boolean; onHold: () => void; onReroll: () => void; disabled: boolean; currency: string;
}) {
  const pool = useMemo(() => reelPool(place.cityId), [place.cityId]);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (!spinning) return;
    const t = setInterval(() => setTick((x) => x + 1), 75);
    return () => clearInterval(t);
  }, [spinning]);
  const shown = spinning ? pool[(tick + index * 3) % pool.length] : place;
  const meta = categoryMeta(shown.category);

  return (
    <motion.li
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.06 }}
      className={cn("relative overflow-hidden rounded-3xl border bg-night-850 transition-colors", held ? "border-ember/50" : "border-white/[0.07]")}
    >
      <div className="flex items-stretch">
        <div className="flex w-20 shrink-0 flex-col items-center justify-center border-r border-white/[0.06] py-4 sm:w-28">
          <div className="font-mono text-[10px] uppercase tracking-widest text-night-500">{label}</div>
          <div className="display mt-1 text-xl text-white sm:text-2xl">{formatTime(time).split(" ")[0]}</div>
          <div className="font-mono text-[10px] text-night-500">{formatTime(time).split(" ")[1]}</div>
        </div>
        <div className="relative flex min-w-0 flex-1 items-center gap-4 p-3 sm:p-4">
          <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl sm:h-24 sm:w-32">
            {spinning ? (
              <div className="absolute inset-0 grid place-items-center" style={{ background: `linear-gradient(135deg, ${meta.color}55, #16151d)` }}>
                <meta.icon className="h-8 w-8 text-white/80" />
              </div>
            ) : (
              <motion.div initial={{ scale: 1.3, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 300, damping: 20 }} className="absolute inset-0">
                <SmartImage srcs={placeImages(place, 400)} alt={place.name} color={placeColor(place)} className="absolute inset-0" />
              </motion.div>
            )}
          </div>
          <div className="min-w-0 flex-1 overflow-hidden">
            <div className="text-[11px] uppercase tracking-[0.12em]" style={{ color: meta.color }}>{shown.kind}</div>
            <motion.div
              key={spinning ? `s-${tick}` : `f-${place.id}`}
              initial={spinning ? { y: -14, opacity: 0.2, filter: "blur(2px)" } : { y: -24, opacity: 0, scale: 1.05 }}
              animate={{ y: 0, opacity: 1, filter: "blur(0px)", scale: 1 }}
              transition={spinning ? { duration: 0.07 } : { type: "spring", stiffness: 500, damping: 18 }}
              className={cn("display truncate text-2xl sm:text-3xl", spinning ? "text-night-300" : "text-white")}
            >
              {shown.name}
            </motion.div>
            {!spinning && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-night-400">
                <span className="inline-flex items-center gap-1"><MapPin className="h-3 w-3" />{place.neighborhood}</span>
                <PriceTag price={place.price} />
                <Rating value={place.rating} />
                <span className="hidden sm:inline">{place.spend ? `~${money(place.spend, currency)}/pp` : "Free"}</span>
              </motion.div>
            )}
          </div>
          {!spinning && (
            <div className="flex shrink-0 flex-col gap-1.5 sm:flex-row">
              <button onClick={onHold} disabled={disabled} aria-pressed={held} aria-label={held ? "Release stop" : "Hold stop"} title={held ? "Held: won't change on re-spin" : "Hold this stop"} className={cn("grid h-9 w-9 place-items-center rounded-full border transition", held ? "border-ember/50 bg-ember/20 text-ember-soft" : "border-white/10 text-night-400 hover:text-white")}>
                {held ? <Lock className="h-4 w-4" /> : <LockOpen className="h-4 w-4" />}
              </button>
              <button onClick={onReroll} disabled={disabled || held} aria-label="Re-roll this stop" title="Re-roll this stop" className="grid h-9 w-9 place-items-center rounded-full border border-white/10 text-night-400 transition hover:text-white disabled:opacity-30">
                <RefreshCw className="h-4 w-4" />
              </button>
              <Link to={`/place/${place.id}`} aria-label={`Open ${place.name}`} className="hidden h-9 w-9 place-items-center rounded-full border border-white/10 text-night-400 hover:text-white sm:grid"><ArrowRight className="h-4 w-4" /></Link>
            </div>
          )}
        </div>
      </div>
      {/* lock-in flash */}
      <AnimatePresence>
        {!spinning && (
          <motion.span key={place.id} initial={{ opacity: 0.6 }} animate={{ opacity: 0 }} transition={{ duration: 0.7 }} className="pointer-events-none absolute inset-0" style={{ background: `linear-gradient(90deg, transparent, ${meta.color}55, transparent)` }} />
        )}
      </AnimatePresence>
      {spinning && <span className="pointer-events-none absolute inset-0 -translate-x-full animate-shimmer bg-gradient-to-r from-transparent via-white/[0.06] to-transparent" />}
    </motion.li>
  );
}

const CONFETTI_COLORS = ["#a259ff", "#ff3d8b", "#ff7a1a", "#ffd166", "#3df5ff", "#ffffff"];

function Confetti({ fire }: { fire: number }) {
  const pieces = useMemo(
    () => Array.from({ length: 56 }, (_, i) => ({
      id: `${fire}-${i}`,
      x: (Math.random() - 0.5) * 900,
      y: -Math.random() * 380 - 60,
      r: Math.random() * 720 - 360,
      s: Math.random() * 0.6 + 0.6,
      c: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      w: Math.random() > 0.5 ? 6 : 10,
      d: Math.random() * 0.2,
    })),
    [fire],
  );
  if (!fire) return null;
  return (
    <div className="pointer-events-none absolute left-1/2 top-24 z-20" aria-hidden key={fire}>
      {pieces.map((p) => (
        <motion.span
          key={p.id}
          className="absolute block rounded-[2px]"
          style={{ background: p.c, width: p.w, height: p.w === 6 ? 14 : 6 }}
          initial={{ x: 0, y: 0, opacity: 1, rotate: 0, scale: p.s }}
          animate={{ x: p.x, y: [0, p.y, p.y + 520], opacity: [1, 1, 0], rotate: p.r }}
          transition={{ duration: 1.9, delay: p.d, ease: [0.15, 0.6, 0.4, 1], times: [0, 0.35, 1] }}
        />
      ))}
    </div>
  );
}
