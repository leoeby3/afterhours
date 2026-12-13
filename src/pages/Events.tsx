import { useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { CalendarDays, Search, X } from "lucide-react";
import type { EventCategory, EventItem } from "@/models";
import { useSocial } from "@/store/social";
import { cityById } from "@/data/cities";
import { EVENT_CATEGORIES, eventCategory, events } from "@/services/events";
import { CityPicker } from "@/components/CityPicker";
import { AvatarStack, DemoNote } from "@/components/social";
import { DateBlock, RsvpButtons } from "@/components/events";
import { Container, DemoBadge, EmptyState, Page } from "@/components/ui";
import { cn, formatTime } from "@/lib/utils";

type When = "all" | "today" | "week" | "weekend" | "month";
type PriceF = "any" | "free" | "20";

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
function range(w: When): { from: string; to?: string } {
  const t = new Date();
  const add = (n: number) => { const d = new Date(t); d.setDate(d.getDate() + n); return iso(d); };
  if (w === "today") return { from: iso(t), to: iso(t) };
  if (w === "week") return { from: iso(t), to: add(6) };
  if (w === "month") return { from: iso(t), to: add(30) };
  if (w === "weekend") {
    const day = t.getDay();
    const toFri = day === 0 ? -2 : day === 6 ? -1 : 5 - day;
    return { from: add(Math.max(0, toFri)), to: add(toFri + 2) };
  }
  return { from: iso(t) };
}

export default function Events() {
  const [params, setParams] = useSearchParams();
  const set = (k: string, v: string | null) => { const n = new URLSearchParams(params); if (v) n.set(k, v); else n.delete(k); setParams(n, { replace: true }); };
  const cityId = params.get("city");
  const cat = params.get("cat") as EventCategory | null;
  const when = (params.get("when") as When) || "all";
  const price = (params.get("price") as PriceF) || "any";
  const q = params.get("q") ?? "";
  const rsvps = useSocial((s) => s.rsvps);

  const list = useMemo(() => {
    const r = range(when);
    return events.list({ cityId, category: cat, from: r.from, to: r.to, maxPrice: price === "free" ? 0 : price === "20" ? 20 : null, text: q });
  }, [cityId, cat, when, price, q]);

  const active = [cityId, cat, when !== "all", price !== "any", q].filter(Boolean).length;

  return (
    <Page>
      <Container className="pt-28 lg:pt-36">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="eyebrow mb-3 flex items-center gap-2">What's on <DemoBadge label="Sample listings" /></div>
            <h1 className="display text-5xl text-white sm:text-6xl">Events</h1>
            <p className="mt-3 max-w-xl text-night-300">Concerts, game days, campus nights, festivals and meetups across every city.</p>
          </div>
        </div>

        <DemoNote className="mt-6 max-w-3xl">These events are invented examples generated for the demo. They are not real, confirmed listings. The app reads events through a provider interface, so a real events API can be connected later.</DemoNote>

        <div className="mt-8 space-y-3">
          <div className="flex flex-wrap gap-3">
            <CityPicker value={cityId} onChange={(id) => set("city", id)} allowAll className="w-full sm:w-72" />
            <div className="relative min-w-0 flex-1 sm:max-w-sm">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-night-400" />
              <input value={q} onChange={(e) => set("q", e.target.value || null)} placeholder="Search events" aria-label="Search events" className="input pl-11" />
            </div>
          </div>
          <div className="no-scrollbar flex gap-2 overflow-x-auto">
            {([["all", "Any date"], ["today", "Tonight"], ["weekend", "This weekend"], ["week", "Next 7 days"], ["month", "Next 30 days"]] as [When, string][]).map(([id, l]) => (
              <button key={id} onClick={() => set("when", id === "all" ? null : id)} className={cn("chip", when === id && "chip-on")}>{l}</button>
            ))}
            <span className="mx-1 w-px shrink-0 bg-white/10" />
            {([["any", "Any price"], ["free", "Free"], ["20", "Under $20"]] as [PriceF, string][]).map(([id, l]) => (
              <button key={id} onClick={() => set("price", id === "any" ? null : id)} className={cn("chip", price === id && "chip-on")}>{l}</button>
            ))}
          </div>
          <div className="no-scrollbar flex gap-2 overflow-x-auto">
            {EVENT_CATEGORIES.map((c) => (
              <button key={c.id} aria-pressed={cat === c.id} onClick={() => set("cat", cat === c.id ? null : c.id)} className={cn("chip", cat === c.id && "border-transparent text-night-950")} style={cat === c.id ? { background: c.color } : undefined}>
                <span>{c.emoji}</span>{c.label}
              </button>
            ))}
            {active > 0 && <button className="chip text-neon-pink" onClick={() => setParams({}, { replace: true })}><X className="h-3.5 w-3.5" /> Clear</button>}
          </div>
        </div>

        <div className="mt-4 text-xs text-night-400">{list.length} event{list.length === 1 ? "" : "s"}{cityId ? ` in ${cityById(cityId)?.name}` : ""}</div>
        <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {list.map((ev, i) => <EventCard key={ev.id} ev={ev} i={i} rsvp={rsvps[ev.id]} />)}
        </div>
        {!list.length && (
          <EmptyState icon={<CalendarDays className="h-6 w-6" />} title="No events match" body="Try another date range, city or category.">
            <button className="btn btn-md btn-ghost" onClick={() => setParams({}, { replace: true })}>Clear filters</button>
          </EmptyState>
        )}
      </Container>
    </Page>
  );
}

function EventCard({ ev, i, rsvp }: { ev: EventItem; i: number; rsvp?: string }) {
  const friends = useSocial((s) => s.friends);
  const meta = eventCategory(ev.category);
  const fr = [...ev.goingIds, ...ev.interestedIds].filter((u) => friends.includes(u));
  return (
    <motion.article initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i, 12) * 0.03 }} className={cn("glass group flex flex-col rounded-3xl p-5 transition hover:border-white/20", rsvp === "going" && "border-ember/40")}>
      <Link to={`/event/${ev.id}`} className="flex gap-4">
        <DateBlock date={ev.date} color={meta.color} />
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-[11px] uppercase tracking-wider" style={{ color: meta.color }}>{meta.emoji} {meta.label}</div>
          <h3 className="mt-1 font-medium leading-snug text-white group-hover:underline">{ev.title}</h3>
          <div className="mt-1 truncate text-xs text-night-400">{formatTime(ev.time)} · {ev.venue} · {cityById(ev.cityId)?.name}</div>
        </div>
      </Link>
      <div className="mt-4 flex items-center justify-between gap-2 text-xs">
        <span className="font-medium text-white">{ev.price ? `$${ev.price}` : "Free"}</span>
        <span className="flex items-center gap-2 text-night-400">
          {fr.length > 0 && <><AvatarStack ids={fr} size={22} max={3} />{fr.length} friend{fr.length === 1 ? "" : "s"}</>}
          <DemoBadge label="Sample" />
        </span>
      </div>
      <div className="mt-4"><RsvpButtons ev={ev} /></div>
    </motion.article>
  );
}

