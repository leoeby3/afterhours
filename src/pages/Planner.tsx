import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, Reorder, motion, useDragControls } from "framer-motion";
import {
  ArrowDown, ArrowUp, BookmarkPlus, CalendarDays, Clock, Copy, Dices, GripVertical, Hourglass, ListOrdered, Map as MapIcon,
  MapPin, Minus, MoonStar, Plus, RotateCcw, Rows3, Trash2, Users, Wand2,
} from "lucide-react";
import type { Place, Stop } from "@/types";
import { CITIES, cityById } from "@/data/cities";
import { placeById, placesInCity } from "@/data/places";
import { CATEGORIES, categoryMeta } from "@/data/categories";
import { placeImages } from "@/lib/images";
import { cn, eveningMinutes, formatDate, formatDuration, formatTime, fromMinutes, money, nightTotals } from "@/lib/utils";
import { useStore, useUI } from "@/store/useStore";
import { useSocial } from "@/store/social";
import { useAddToNight } from "@/lib/actions";
import { MapView } from "@/components/MapView";
import { PlaceRow } from "@/components/cards";
import { CategoryBadge, Container, EmptyState, Page, PriceTag, SmartImage, placeColor } from "@/components/ui";

type View = "build" | "timeline" | "map";

export default function Planner() {
  const night = useStore((s) => s.night);
  const [view, setView] = useState<View>("build");
  const city = cityById(night.cityId);

  return (
    <Page className="pt-24 lg:pt-32">
      <div className="pointer-events-none absolute left-0 right-0 top-0 -z-0 h-[500px] bg-[radial-gradient(60%_60%_at_20%_0%,rgba(162,89,255,0.18),transparent_70%),radial-gradient(40%_50%_at_90%_10%,rgba(255,122,26,0.12),transparent_70%)]" />
      <Container className="relative">
        <Header />
        {night.stops.length === 0 ? (
          <EmptyPlan />
        ) : (
          <>
            <div className="mb-8 mt-10 flex items-center justify-between gap-4">
              <div className="inline-flex rounded-full border border-white/[0.08] bg-night-850 p-1" role="tablist">
                {([["build", "Build", Rows3], ["timeline", "Timeline", ListOrdered], ["map", "Route", MapIcon]] as const).map(([id, label, Icon]) => (
                  <button key={id} role="tab" aria-selected={view === id} onClick={() => setView(id)} className={cn("relative inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm transition sm:px-5", view === id ? "text-night-950" : "text-night-300 hover:text-white")}>
                    {view === id && <motion.span layoutId="planner-tab" className="absolute inset-0 rounded-full bg-white" transition={{ type: "spring", stiffness: 400, damping: 32 }} />}
                    <Icon className="relative h-4 w-4" /><span className="relative">{label}</span>
                  </button>
                ))}
              </div>
              <span className="hidden text-sm text-night-400 sm:block">{city ? `${city.name} · ` : ""}{formatDate(night.date)}</span>
            </div>
            <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
              <AnimatePresence mode="wait">
                <motion.div key={view} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3 }}>
                  {view === "build" && <BuildView />}
                  {view === "timeline" && <TimelineView />}
                  {view === "map" && <RouteView />}
                </motion.div>
              </AnimatePresence>
              <Summary />
            </div>
            <Suggestions />
          </>
        )}
      </Container>
    </Page>
  );
}

function Header() {
  const night = useStore((s) => s.night);
  const updateNight = useStore((s) => s.updateNight);
  const city = cityById(night.cityId);
  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="eyebrow flex items-center gap-2"><MoonStar className="h-3.5 w-3.5 text-ember" />Night planner{city && <span className="text-night-500">· {city.name}</span>}</div>
        <Link to="/planner/groups" className="btn btn-sm btn-ghost"><Users className="h-4 w-4" /> Group plans</Link>
      </div>
      <input
        value={night.name}
        onChange={(e) => updateNight({ name: e.target.value })}
        aria-label="Night name"
        className="display w-full bg-transparent text-[clamp(2.6rem,7vw,5.5rem)] font-light leading-[1] tracking-tightest text-white outline-none placeholder:text-night-600 focus:text-gradient"
        placeholder="Name your night"
        maxLength={60}
      />
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <label className="inline-flex h-11 items-center gap-2 rounded-full border border-white/[0.08] bg-night-850 pl-4 pr-2 text-sm text-night-200">
          <CalendarDays className="h-4 w-4 text-night-400" />
          <input type="date" value={night.date} onChange={(e) => e.target.value && updateNight({ date: e.target.value })} className="bg-transparent text-white outline-none" aria-label="Date" />
        </label>
        <div className="inline-flex h-11 items-center gap-1 rounded-full border border-white/[0.08] bg-night-850 pl-4 pr-1.5 text-sm text-night-200">
          <Users className="mr-1 h-4 w-4 text-night-400" />
          <span className="min-w-[72px] text-white">{night.partySize} {night.partySize === 1 ? "person" : "people"}</span>
          <button aria-label="Fewer people" onClick={() => updateNight({ partySize: Math.max(1, night.partySize - 1) })} className="grid h-8 w-8 place-items-center rounded-full hover:bg-white/10"><Minus className="h-4 w-4" /></button>
          <button aria-label="More people" onClick={() => updateNight({ partySize: Math.min(20, night.partySize + 1) })} className="grid h-8 w-8 place-items-center rounded-full hover:bg-white/10"><Plus className="h-4 w-4" /></button>
        </div>
      </div>
    </div>
  );
}

function EmptyPlan() {
  return (
    <div className="mt-12">
      <EmptyState icon={<MoonStar className="h-6 w-6" />} title="Your night is a blank page" body="Add places as you browse with the + button, or let us generate a complete night for you. Pick a city to get started.">
        <Link to="/discover" className="btn btn-md btn-primary"><Plus className="h-4 w-4" />Find places</Link>
        <Link to="/surprise" className="btn btn-md btn-ember"><Dices className="h-4 w-4" />Surprise me</Link>
      </EmptyState>
      <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-5">
        {CITIES.filter((c) => ["new-york", "miami", "austin", "nashville", "state-college"].includes(c.id)).map((c) => (
          <Link key={c.id} to={`/city/${c.id}`} className="group rounded-2xl border border-white/[0.07] bg-night-850 p-4 transition hover:border-white/20">
            <div className="mb-6 h-1 w-8 rounded-full transition-all group-hover:w-14" style={{ background: c.accent }} />
            <div className="display text-xl text-white">{c.name}</div>
            <div className="text-xs text-night-400">{placesInCity(c.id).length} places</div>
          </Link>
        ))}
      </div>
    </div>
  );
}

/* ── Build: reorderable editable list ── */
function BuildView() {
  const night = useStore((s) => s.night);
  const reorder = useStore((s) => s.reorderStops);
  const ids = night.stops.map((s) => s.uid);
  return (
    <div>
      <p className="mb-4 flex items-center gap-2 text-xs text-night-400"><GripVertical className="h-3.5 w-3.5" />Drag stops (or use the arrows) to rearrange. Times stay in their slots.</p>
      <Reorder.Group axis="y" values={ids} onReorder={reorder} className="space-y-3">
        {night.stops.map((s, i) => <StopItem key={s.uid} stop={s} index={i} total={night.stops.length} next={night.stops[i + 1]} />)}
      </Reorder.Group>
    </div>
  );
}

function StopItem({ stop, index, total, next }: { stop: Stop; index: number; total: number; next?: Stop }) {
  const place = placeById(stop.placeId);
  const controls = useDragControls();
  const { moveStop, updateStop, removeStop } = useStore.getState();
  const toast = useUI((s) => s.toast);
  const city = cityById(place?.cityId);
  if (!place) return null;
  const gap = next ? eveningMinutes(next.time) - (eveningMinutes(stop.time) + place.duration) : null;

  return (
    <Reorder.Item value={stop.uid} dragListener={false} dragControls={controls} className="relative list-none" whileDrag={{ scale: 1.02, zIndex: 20, boxShadow: "0 30px 60px -20px rgba(0,0,0,0.8)" }}>
      <div className="group flex gap-3 rounded-3xl border border-white/[0.07] bg-night-850 p-3 sm:gap-4 sm:p-4">
        <div className="flex flex-col items-center gap-1">
          <button onPointerDown={(e) => controls.start(e)} aria-label="Drag to reorder" className="grid h-8 w-8 cursor-grab touch-none place-items-center rounded-lg text-night-500 hover:bg-white/5 hover:text-white active:cursor-grabbing"><GripVertical className="h-4 w-4" /></button>
          <span className="grid h-7 w-7 place-items-center rounded-full font-mono text-xs font-semibold text-night-950" style={{ background: placeColor(place) }}>{index + 1}</span>
          <button onClick={() => moveStop(index, index - 1)} disabled={index === 0} aria-label="Move up" className="grid h-7 w-7 place-items-center rounded-lg text-night-400 hover:bg-white/5 hover:text-white disabled:opacity-20"><ArrowUp className="h-3.5 w-3.5" /></button>
          <button onClick={() => moveStop(index, index + 1)} disabled={index === total - 1} aria-label="Move down" className="grid h-7 w-7 place-items-center rounded-lg text-night-400 hover:bg-white/5 hover:text-white disabled:opacity-20"><ArrowDown className="h-3.5 w-3.5" /></button>
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex gap-4">
            <Link to={`/place/${place.id}`} className="shrink-0">
              <SmartImage srcs={placeImages(place, 300)} alt={place.name} color={placeColor(place)} className="h-20 w-20 rounded-2xl sm:h-24 sm:w-28" />
            </Link>
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[11px] uppercase tracking-[0.12em]" style={{ color: placeColor(place) }}>{place.kind}</div>
                  <Link to={`/place/${place.id}`} className="display block truncate text-2xl text-white hover:underline">{place.name}</Link>
                  <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-night-400">
                    <span className="inline-flex items-center gap-1"><MapPin className="h-3 w-3" />{place.neighborhood}</span>
                    <span className="inline-flex items-center gap-1"><Hourglass className="h-3 w-3" />{formatDuration(place.duration)}</span>
                    <span>{place.spend ? `~${money(place.spend, city?.currency)}/pp` : "Free"}</span>
                  </div>
                </div>
                <button
                  onClick={() => { removeStop(stop.uid); toast({ title: "Removed from your night", body: place.name, tone: "neutral" }); }}
                  aria-label={`Remove ${place.name}`}
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-night-500 transition hover:bg-red-500/10 hover:text-red-400"
                ><Trash2 className="h-4 w-4" /></button>
              </div>
            </div>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-[150px_1fr]">
            <label className="flex h-11 items-center gap-2 rounded-xl border border-white/[0.08] bg-night-800 px-3 text-sm focus-within:border-volt/60">
              <Clock className="h-4 w-4 shrink-0 text-night-400" />
              <input type="time" value={stop.time} step={900} onChange={(e) => e.target.value && updateStop(stop.uid, { time: e.target.value })} className="w-full bg-transparent text-white outline-none" aria-label={`Time for ${place.name}`} />
            </label>
            <input
              value={stop.note}
              onChange={(e) => updateStop(stop.uid, { note: e.target.value })}
              placeholder="Add a note: reservation name, what to order, dress code…"
              aria-label={`Note for ${place.name}`}
              className="input"
              maxLength={200}
            />
          </div>
        </div>
      </div>
      {gap != null && (
        <div className="flex items-center gap-3 py-1 pl-[26px] text-[11px] text-night-500">
          <span className="h-5 w-px bg-gradient-to-b from-white/20 to-transparent" />
          {gap < 0 ? <span className="text-ember-soft">Overlaps by {formatDuration(-gap)}, consider adjusting times</span> : <span>{formatDuration(gap)} to get to the next stop</span>}
        </div>
      )}
    </Reorder.Item>
  );
}

/* ── Timeline: the beautiful read-only view ── */
function TimelineView() {
  const night = useStore((s) => s.night);
  const stops = [...night.stops].sort((a, b) => eveningMinutes(a.time) - eveningMinutes(b.time));
  const totals = nightTotals(night);
  return (
    <div className="relative rounded-[28px] border border-white/[0.07] bg-night-850/60 p-5 sm:p-10">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="eyebrow">{formatDate(night.date)}</div>
          <div className="display mt-2 text-3xl text-white sm:text-4xl">{night.name}</div>
        </div>
        <div className="font-mono text-sm text-night-300">{formatTime(fromMinutes(totals.start))} → {formatTime(fromMinutes(totals.end))}</div>
      </div>
      <ol className="relative">
        <span className="absolute bottom-6 left-[19px] top-4 w-[2px] rounded-full bg-gradient-to-b from-volt via-neon-pink to-ember sm:left-[111px]" aria-hidden />
        {stops.map((s, i) => {
          const p = placeById(s.placeId)!;
          if (!p) return null;
          return (
            <motion.li key={s.uid} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.08 }} className="relative mb-10 grid grid-cols-[40px_1fr] gap-4 sm:grid-cols-[96px_32px_1fr] sm:gap-0">
              <div className="hidden pr-6 text-right sm:block">
                <div className="display text-2xl leading-none text-white">{formatTime(s.time).split(" ")[0]}</div>
                <div className="mt-1 font-mono text-[10px] text-night-400">{formatTime(s.time).split(" ")[1]}</div>
              </div>
              <div className="relative flex justify-center pt-1.5 sm:-ml-[1px]">
                <span className="relative z-10 grid h-10 w-10 place-items-center rounded-full ring-[6px] ring-night-850 sm:h-8 sm:w-8" style={{ background: placeColor(p) }}>
                  {(() => { const Icon = categoryMeta(p.category).icon; return <Icon className="h-4 w-4 text-night-950" />; })()}
                </span>
              </div>
              <Link to={`/place/${p.id}`} className="group overflow-hidden rounded-3xl border border-white/[0.07] bg-night-900 transition hover:border-white/20 sm:ml-4">
                <div className="relative h-40 sm:h-48">
                  <SmartImage srcs={placeImages(p, 900)} alt={p.name} color={placeColor(p)} className="absolute inset-0" imgClassName="transition-transform duration-1000 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-t from-night-900 to-transparent" />
                  <div className="absolute left-4 top-4 flex items-center gap-2">
                    <span className="rounded-full bg-black/50 px-2.5 py-1 font-mono text-xs text-white backdrop-blur-md sm:hidden">{formatTime(s.time)}</span>
                    <CategoryBadge category={p.category} kind={p.kind} />
                  </div>
                </div>
                <div className="-mt-6 p-5 pt-0">
                  <div className="display relative text-3xl text-white">{p.name}</div>
                  <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-night-400">
                    <span>{p.neighborhood}</span><PriceTag price={p.price} /><span>{formatDuration(p.duration)}</span>
                  </div>
                  <p className="mt-3 text-sm text-night-300">{p.short}</p>
                  {s.note && <p className="mt-3 rounded-xl border-l-2 border-ember bg-ember/5 px-3 py-2 text-sm italic text-night-100">{s.note}</p>}
                </div>
              </Link>
            </motion.li>
          );
        })}
        <li className="relative grid grid-cols-[40px_1fr] gap-4 sm:grid-cols-[96px_32px_1fr] sm:gap-0">
          <div className="hidden pr-6 text-right sm:block"><div className="display text-2xl leading-none text-night-300">{formatTime(fromMinutes(totals.end)).split(" ")[0]}</div><div className="mt-1 font-mono text-[10px] text-night-500">{formatTime(fromMinutes(totals.end)).split(" ")[1]}</div></div>
          <div className="flex justify-center"><span className="relative z-10 grid h-10 w-10 place-items-center rounded-full bg-night-700 ring-[6px] ring-night-850 sm:h-8 sm:w-8"><MoonStar className="h-4 w-4 text-ember-soft" /></span></div>
          <div className="self-center sm:ml-4"><div className="display text-xl italic text-night-200">Home safe.</div><div className="text-xs text-night-500">Book your ride before last call.</div></div>
        </li>
      </ol>
    </div>
  );
}

function RouteView() {
  const night = useStore((s) => s.night);
  const places = night.stops.map((s) => placeById(s.placeId)).filter(Boolean) as Place[];
  const [active, setActive] = useState<string | null>(null);
  const city = cityById(night.cityId) ?? CITIES[0];
  return (
    <div className="overflow-hidden rounded-[28px] border border-white/[0.07]">
      <div className="relative h-[520px]">
        <MapView places={places} activeId={active} onSelect={setActive} center={city.center} zoom={city.zoom} viewKey={places.map((p) => p.id).join()} className="h-full w-full" numbered route fit />
      </div>
      <div className="no-scrollbar flex gap-2 overflow-x-auto bg-night-850 p-3">
        {places.map((p, i) => (
          <button key={p.id} onClick={() => setActive(p.id)} className={cn("chip shrink-0", active === p.id && "chip-on")}>
            <span className="grid h-5 w-5 place-items-center rounded-full text-[10px] font-bold text-night-950" style={{ background: placeColor(p) }}>{i + 1}</span>{p.name}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ── Summary sidebar ── */
function Summary() {
  const night = useStore((s) => s.night);
  const { saveNight, reflow, sortByTime, resetNight } = useStore.getState();
  const isSaved = useStore((s) => s.savedNights.some((n) => n.id === s.night.id));
  const { toast, ask } = useUI();
  const totals = nightTotals(night);
  const city = cityById(night.cityId);
  const cur = city?.currency ?? "$";
  const mix = useMemo(() => {
    const counts = new Map<string, number>();
    night.stops.forEach((s) => { const p = placeById(s.placeId); if (p) counts.set(p.category, (counts.get(p.category) ?? 0) + 1); });
    return CATEGORIES.filter((c) => counts.has(c.id)).map((c) => ({ ...c, n: counts.get(c.id)! }));
  }, [night.stops]);

  async function copyPlan() {
    const lines = [
      `${night.name} · ${formatDate(night.date)}${city ? ` · ${city.name}` : ""}`,
      ...[...night.stops].sort((a, b) => eveningMinutes(a.time) - eveningMinutes(b.time)).map((s) => {
        const p = placeById(s.placeId)!;
        return `${formatTime(s.time)}  ${p.name} (${p.neighborhood})${s.note ? ` | ${s.note}` : ""}`;
      }),
      `Est. ${money(totals.total, cur)} for ${night.partySize}`,
      "Planned with AFTERHOURS",
    ];
    try { await navigator.clipboard.writeText(lines.join("\n")); toast({ title: "Itinerary copied", body: "Paste it in the group chat", tone: "neutral" }); }
    catch { toast({ title: "Couldn't access the clipboard", tone: "neutral" }); }
  }

  return (
    <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
      <div className="relative overflow-hidden rounded-[28px] border border-white/[0.08] bg-night-850 p-6">
        <div className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-ember/20 blur-3xl" />
        <div className="eyebrow relative">Estimated total</div>
        <motion.div key={totals.total} initial={{ opacity: 0.4, y: 6 }} animate={{ opacity: 1, y: 0 }} className="display relative mt-2 text-6xl text-white">{money(totals.total, cur)}</motion.div>
        <div className="relative mt-1 text-sm text-night-400">{money(totals.perPerson, cur)} per person × {night.partySize}</div>

        <div className="relative mt-6 grid grid-cols-3 gap-2 border-t border-white/[0.06] pt-5 text-center">
          <Stat k="Stops" v={String(totals.count)} />
          <Stat k="Starts" v={formatTime(fromMinutes(totals.start))} />
          <Stat k="Length" v={formatDuration(totals.span)} />
        </div>

        {mix.length > 0 && (
          <div className="relative mt-5">
            <div className="flex h-2 overflow-hidden rounded-full bg-night-700">
              {mix.map((m) => <span key={m.id} style={{ width: `${(m.n / totals.count) * 100}%`, background: m.color }} />)}
            </div>
            <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1">
              {mix.map((m) => <span key={m.id} className="inline-flex items-center gap-1.5 text-xs text-night-300"><span className="h-2 w-2 rounded-full" style={{ background: m.color }} />{m.label} {m.n}</span>)}
            </div>
          </div>
        )}

        <button
          onClick={() => { const s = saveNight(); if (s) useSocial.getState().logPlan(s); if (s) toast({ title: isSaved ? "Night updated" : "Night saved", body: s.name, tone: "volt", action: { label: "View", to: "/saved?tab=nights" } }); }}
          className="btn btn-md btn-volt relative mt-6 w-full"
        ><BookmarkPlus className="h-4 w-4" />{isSaved ? "Update saved night" : "Save this night"}</button>
        <div className="relative mt-2 grid grid-cols-2 gap-2">
          <button onClick={() => { reflow(); toast({ title: "Times reflowed", body: "Stops spaced back to back", tone: "neutral" }); }} className="btn btn-sm btn-ghost"><Wand2 className="h-3.5 w-3.5" />Auto-time</button>
          <button onClick={sortByTime} className="btn btn-sm btn-ghost"><Clock className="h-3.5 w-3.5" />Sort by time</button>
          <button onClick={copyPlan} className="btn btn-sm btn-ghost"><Copy className="h-3.5 w-3.5" />Copy</button>
          <button
            onClick={() => ask({ title: "Clear this night?", body: "All stops will be removed from your current plan. Saved nights aren't affected.", confirmLabel: "Clear night", onConfirm: () => { resetNight(night.cityId); toast({ title: "Night cleared", tone: "neutral" }); } })}
            className="btn btn-sm btn-ghost hover:!border-red-500/40 hover:!text-red-300"
          ><RotateCcw className="h-3.5 w-3.5" />Clear</button>
        </div>
      </div>
      <p className="px-2 text-xs leading-relaxed text-night-500">Estimates use typical spend per person and exclude tips, tickets bought in advance and transport.</p>
    </aside>
  );
}

function Stat({ k, v }: { k: string; v: string }) {
  return (
    <div>
      <div className="text-sm font-medium text-white">{v}</div>
      <div className="mt-0.5 text-[11px] text-night-500">{k}</div>
    </div>
  );
}

function Suggestions() {
  const night = useStore((s) => s.night);
  const add = useAddToNight();
  const list = useMemo(() => {
    if (!night.cityId) return [];
    const inPlan = new Set(night.stops.map((s) => s.placeId));
    const haveCats = new Set(night.stops.map((s) => placeById(s.placeId)?.category));
    return placesInCity(night.cityId).filter((p) => !inPlan.has(p.id)).sort((a, b) => Number(haveCats.has(a.category)) - Number(haveCats.has(b.category)) || b.rating - a.rating).slice(0, 6);
  }, [night.cityId, night.stops]);
  if (!list.length) return null;
  return (
    <section className="mt-16">
      <div className="eyebrow mb-2">Round out the night</div>
      <h2 className="display mb-6 text-3xl text-white sm:text-4xl">More in {cityById(night.cityId)?.name}</h2>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((p) => (
          <PlaceRow key={p.id} place={p} right={
            <button onClick={(e) => { e.preventDefault(); add(p.id); }} aria-label={`Add ${p.name}`} className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white text-night-950 transition hover:scale-105"><Plus className="h-4 w-4" /></button>
          } />
        ))}
      </div>
    </section>
  );
}
