import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import L from "leaflet";
import { MapContainer, Marker, TileLayer, Tooltip, useMap } from "react-leaflet";
import { CalendarClock, CalendarDays, Flame, Layers, Radio, Star, Users, X } from "lucide-react";
import type { EventItem, UserId } from "@/models";
import type { Place } from "@/types";
import { ME, myVisibleTo, useSocial, userById } from "@/store/social";
import { useStore } from "@/store/useStore";
import { DEMO_STATUS } from "@/data/demo/users";
import { placeById } from "@/data/places";
import { cityById } from "@/data/cities";
import { events as eventsApi, eventCategory } from "@/services/events";
import { CityPicker } from "@/components/CityPicker";
import { Avatar, AvatarStack, DemoNote, ProfilePreview, Sheet, friendStatusLine } from "@/components/social";
import { PrivacyPanel, SharingStatusBar } from "@/components/PrivacyPanel";
import { DemoBadge, SmartImage, placeColor } from "@/components/ui";
import { placeImages } from "@/lib/images";
import { cn, dayLabel, formatTime, todayISO } from "@/lib/utils";

type Layer = "live" | "planned" | "interested" | "events" | "popular";
const LAYERS: { id: Layer; label: string; color: string; icon: typeof Radio }[] = [
  { id: "live", label: "Live location", color: "#c6ff3d", icon: Radio },
  { id: "planned", label: "Planned", color: "#ff7a1a", icon: CalendarClock },
  { id: "interested", label: "Interested", color: "#3df5ff", icon: Star },
  { id: "events", label: "Events", color: "#ff3d8b", icon: CalendarDays },
  { id: "popular", label: "Popular", color: "#ffd166", icon: Flame },
];

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

function avatarIcon(userId: UserId, color: string, tag: string) {
  const u = userById(userId);
  const [a, b] = u?.avatarHue ?? ["#444", "#222"];
  const initials = (u?.name ?? "?").split(/\s+/).map((w) => w[0]).slice(0, 2).join("");
  const inner = u?.avatarUrl ? `<img src="${esc(u.avatarUrl)}" style="width:100%;height:100%;object-fit:cover"/>` : esc(initials);
  return L.divIcon({
    className: "ah-friend",
    html: `<div class="ah-friend-wrap" style="--c:${color}"><span class="ah-friend-pulse"></span><div class="ah-friend-av" style="background:linear-gradient(135deg,${a},${b})">${inner}</div><span class="ah-friend-tag">${esc(tag)}</span></div>`,
    iconSize: [44, 44],
    iconAnchor: [22, 22],
  });
}

function spotIcon(color: string, glyph: string, count: number) {
  return L.divIcon({
    className: "ah-spot",
    html: `<div class="ah-spot-pin" style="--c:${color}"><span>${glyph}</span>${count > 1 ? `<b>${count}</b>` : ""}</div>`,
    iconSize: [30, 30],
    iconAnchor: [15, 15],
  });
}

type Spot = { key: string; layer: Exclude<Layer, "live">; coords: [number, number]; place?: Place; event?: EventItem; userIds: UserId[] };

export default function SocialMap() {
  const s = useSocial();
  const night = useStore((st) => st.night);
  const [params, setParams] = useSearchParams();
  const cityId = params.get("city");
  const [layers, setLayers] = useState<Set<Layer>>(new Set(["live", "planned", "interested", "events"]));
  const [preview, setPreview] = useState<UserId | null>(null);
  const [selected, setSelected] = useState<Spot | null>(null);
  const [privacy, setPrivacy] = useState(params.get("privacy") === "1");
  const [list, setList] = useState(false);
  const toggle = (l: Layer) => setLayers((prev) => { const n = new Set(prev); n.has(l) ? n.delete(l) : n.add(l); return n; });

  const friends = s.friends;
  const inCity = (c?: string) => !cityId || c === cityId;

  const live = useMemo(() => friends.filter((id) => DEMO_STATUS[id]?.live && inCity(DEMO_STATUS[id].live!.cityId)), [friends, cityId]); // eslint-disable-line react-hooks/exhaustive-deps

  const spots = useMemo(() => {
    const out = new Map<string, Spot>();
    const add = (layer: Spot["layer"], placeId: string, userId?: UserId) => {
      const place = placeById(placeId);
      if (!place || !inCity(place.cityId)) return;
      const key = `${layer}:${placeId}`;
      const cur = out.get(key) ?? { key, layer, coords: nudge(place.coords, layer), place, userIds: [] };
      if (userId && !cur.userIds.includes(userId)) cur.userIds.push(userId);
      out.set(key, cur);
    };
    for (const id of friends) {
      const st = DEMO_STATUS[id];
      if (!st) continue;
      st.plans.forEach((p) => add("planned", p.placeId, id));
      st.interested.forEach((p) => add("interested", p, id));
    }
    s.interested.forEach((p) => add("interested", p, ME));
    if (s.sharing.sharePlans) night.stops.forEach((st) => add("planned", st.placeId, ME));
    // popular = places with the most friend activity
    const score = new Map<string, number>();
    for (const sp of out.values()) if (sp.place) score.set(sp.place.id, (score.get(sp.place.id) ?? 0) + sp.userIds.length);
    for (const id of friends) { const l = DEMO_STATUS[id]?.live; if (l) { const p = [...score.keys()].find((pid) => placeById(pid)?.name === l.label); if (p) score.set(p, (score.get(p) ?? 0) + 1); } }
    [...score.entries()].filter(([, n]) => n >= 2).forEach(([pid, n]) => {
      const place = placeById(pid)!;
      out.set(`popular:${pid}`, { key: `popular:${pid}`, layer: "popular", coords: nudge(place.coords, "popular"), place, userIds: new Array(n).fill(0).map((_, i) => String(i)) });
    });
    const today = todayISO();
    eventsApi.list({ cityId, from: today }).slice(0, cityId ? 20 : 60).forEach((ev) => {
      const place = placeById(ev.placeId);
      if (!place) return;
      const fr = [...ev.goingIds, ...ev.interestedIds].filter((u) => friends.includes(u));
      out.set(`events:${ev.id}`, { key: `events:${ev.id}`, layer: "events", coords: nudge(place.coords, "events"), place, event: ev, userIds: fr });
    });
    return [...out.values()];
  }, [friends, s.interested, s.sharing.sharePlans, night.stops, cityId]); // eslint-disable-line react-hooks/exhaustive-deps

  const visibleSpots = spots.filter((sp) => layers.has(sp.layer));
  const meVisible = s.sharing.enabled && !s.sharing.paused && s.mySpot && myVisibleTo(s).length > 0;

  const fitPoints: [number, number][] = [
    ...(layers.has("live") ? live.map((id) => DEMO_STATUS[id].live!.coords) : []),
    ...visibleSpots.map((sp) => sp.coords),
    ...(meVisible && inCity(s.mySpot!.cityId) ? [s.mySpot!.coords] : []),
  ];
  const city = cityById(cityId);

  const sorted = [...friends].sort((a, b) => rank(a) - rank(b));

  return (
    <main className="fixed inset-x-0 bottom-16 top-16 flex lg:bottom-0 lg:top-[72px]">
      <aside className="hidden w-[400px] shrink-0 flex-col overflow-y-auto border-r border-white/[0.06] bg-night-900 lg:flex">
        <div className="space-y-4 border-b border-white/[0.06] p-6">
          <div>
            <div className="eyebrow mb-2 flex items-center gap-2">Social map <DemoBadge label="Sample locations" /></div>
            <h1 className="display text-4xl text-white">Where's <span className="italic text-night-400">everyone?</span></h1>
          </div>
          <SharingStatusBar onOpenSettings={() => setPrivacy(true)} />
          <CityPicker value={cityId} onChange={(id) => { setParams(id ? { city: id } : {}, { replace: true }); setSelected(null); }} allowAll allLabel="All cities" />
          <LayerChips layers={layers} toggle={toggle} />
        </div>
        <div className="flex-1 p-4">
          <div className="px-2 pb-2 text-xs text-night-400">{friends.length} friends · {live.length} sharing location{cityId ? ` in ${city?.name}` : ""}</div>
          <FriendList ids={sorted} onPick={setPreview} />
          <DemoNote className="mt-4">Friend locations, plans and interests are invented samples for demo accounts. Nothing here updates live, and nobody is tracked.</DemoNote>
        </div>
      </aside>

      <div className="relative flex-1">
        <MapContainer center={[38.5, -92]} zoom={4} zoomControl={false} className="absolute inset-0 h-full w-full">
          <TileLayer url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/">CARTO</a>' subdomains="abcd" maxZoom={19} />
          <Fit points={fitPoints} viewKey={`${cityId}-${[...layers].join()}`} fallback={city ? { center: city.center, zoom: city.zoom } : null} />
          {visibleSpots.map((sp) => {
            const meta = LAYERS.find((l) => l.id === sp.layer)!;
            const glyph = sp.layer === "planned" ? "◷" : sp.layer === "interested" ? "★" : sp.layer === "popular" ? "🔥" : "♪";
            return (
              <Marker key={sp.key} position={sp.coords} icon={spotIcon(meta.color, glyph, sp.layer === "popular" ? 0 : sp.userIds.length)} eventHandlers={{ click: () => setSelected(sp) }} title={sp.event?.title ?? sp.place?.name}>
                <Tooltip direction="top" offset={[0, -16]} className="!rounded-lg !border-0 !bg-night-900 !px-2.5 !py-1 !text-xs !text-white before:!hidden">
                  {meta.label}: {sp.event?.title ?? sp.place?.name}
                </Tooltip>
              </Marker>
            );
          })}
          {layers.has("live") && live.map((id) => {
            const l = DEMO_STATUS[id].live!;
            return (
              <Marker key={id} position={l.coords} icon={avatarIcon(id, "#c6ff3d", "Sample")} zIndexOffset={800} eventHandlers={{ click: () => setPreview(id) }} title={userById(id)?.name}>
                <Tooltip direction="top" offset={[0, -24]} className="!rounded-lg !border-0 !bg-night-900 !px-2.5 !py-1 !text-xs !text-white before:!hidden">
                  {userById(id)?.name} · {l.label} · sample
                </Tooltip>
              </Marker>
            );
          })}
          {meVisible && inCity(s.mySpot!.cityId) && (
            <Marker position={s.mySpot!.coords} icon={avatarIcon(ME, "#a259ff", "You")} zIndexOffset={900} eventHandlers={{ click: () => setPrivacy(true) }}>
              <Tooltip direction="top" offset={[0, -24]} className="!rounded-lg !border-0 !bg-night-900 !px-2.5 !py-1 !text-xs !text-white before:!hidden">You · visible to {myVisibleTo(s).length} friends</Tooltip>
            </Marker>
          )}
          <ZoomBR />
        </MapContainer>

        {/* mobile controls */}
        <div className="pointer-events-none absolute inset-x-0 top-0 z-[500] space-y-2 bg-gradient-to-b from-night-900/95 to-transparent p-3 pb-8 lg:hidden">
          <div className="pointer-events-auto flex gap-2">
            <CityPicker value={cityId} onChange={(id) => { setParams(id ? { city: id } : {}, { replace: true }); setSelected(null); }} allowAll allLabel="All cities" className="flex-1" />
            <button onClick={() => setList(true)} className="btn btn-md btn-ghost shrink-0 bg-night-900/80"><Users className="h-4 w-4" /> {friends.length}</button>
          </div>
          <div className="pointer-events-auto"><LayerChips layers={layers} toggle={toggle} scroll /></div>
        </div>
        <div className="absolute inset-x-3 bottom-3 z-[500] lg:hidden">
          {!selected && <SharingStatusBar onOpenSettings={() => setPrivacy(true)} />}
        </div>

        {/* legend */}
        <div className="glass absolute left-4 top-4 z-[500] hidden rounded-2xl px-4 py-3 lg:block">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
            {LAYERS.map((l) => <span key={l.id} className={cn("inline-flex items-center gap-1.5 text-xs", layers.has(l.id) ? "text-night-200" : "text-night-500 line-through")}><span className="h-2.5 w-2.5 rounded-full" style={{ background: l.color }} />{l.label}</span>)}
            <span className="text-[10px] uppercase tracking-widest text-night-500">All sample data</span>
          </div>
        </div>

        {!fitPoints.length && (
          <div className="absolute inset-0 z-[400] grid place-items-center p-6">
            <div className="glass-strong max-w-sm rounded-3xl p-6 text-center">
              <Layers className="mx-auto h-6 w-6 text-night-300" />
              <div className="mt-3 font-medium text-white">Nothing to show here</div>
              <p className="mt-1 text-sm text-night-400">{cityId ? `None of your friends have shared anything in ${city?.name}. Try all cities or turn on more layers.` : "Turn on a layer to see friends and events."}</p>
              {cityId && <button className="btn btn-sm btn-ghost mt-4" onClick={() => setParams({}, { replace: true })}>Show all cities</button>}
            </div>
          </div>
        )}

        <AnimatePresence>
          {selected && <SpotCard spot={selected} onClose={() => setSelected(null)} onUser={setPreview} />}
        </AnimatePresence>
      </div>

      <ProfilePreview userId={preview} onClose={() => setPreview(null)} />
      <Sheet open={privacy} onClose={() => setPrivacy(false)} title="Location privacy" side>
        <PrivacyPanel />
      </Sheet>
      <Sheet open={list} onClose={() => setList(false)} title="Friends on the map">
        <FriendList ids={sorted} onPick={(id) => { setList(false); setPreview(id); }} />
        <DemoNote className="mt-4">Friend locations and plans are invented samples. Nothing updates live.</DemoNote>
      </Sheet>
    </main>
  );
}

/** Offset each layer slightly so markers for the same venue don't stack. */
const NUDGE: Record<Spot["layer"], [number, number]> = { planned: [0, 0], interested: [0.0016, 0.0022], events: [-0.0016, 0.0022], popular: [0.0022, -0.0012] };
function nudge(c: [number, number], layer: Spot["layer"]): [number, number] {
  const [a, b] = NUDGE[layer];
  return [c[0] + a, c[1] + b];
}

function rank(id: UserId) {
  const k = friendStatusLine(id).kind;
  return k === "live" ? 0 : k === "plan" ? 1 : 2;
}

function LayerChips({ layers, toggle, scroll }: { layers: Set<Layer>; toggle: (l: Layer) => void; scroll?: boolean }) {
  return (
    <div className={cn("flex gap-2", scroll ? "no-scrollbar overflow-x-auto" : "flex-wrap")}>
      {LAYERS.map((l) => {
        const on = layers.has(l.id);
        return (
          <button key={l.id} aria-pressed={on} onClick={() => toggle(l.id)} className={cn("chip h-8 shrink-0 text-xs", on ? "border-transparent text-night-950" : "bg-night-900/70")} style={on ? { background: l.color } : undefined}>
            <l.icon className="h-3.5 w-3.5" />{l.label}
          </button>
        );
      })}
    </div>
  );
}

function FriendList({ ids, onPick }: { ids: UserId[]; onPick: (id: UserId) => void }) {
  if (!ids.length) return <div className="rounded-2xl border border-white/10 p-6 text-center text-sm text-night-400">No friends yet. <Link to="/friends?tab=find" className="text-volt-soft underline">Find people</Link></div>;
  return (
    <ul className="space-y-1">
      {ids.map((id) => {
        const u = userById(id)!;
        const st = friendStatusLine(id);
        return (
          <li key={id}>
            <button onClick={() => onPick(id)} className="flex w-full items-center gap-3 rounded-2xl p-2 text-left transition hover:bg-white/[0.04]">
              <Avatar user={u} size={42} ring={st.kind === "live" ? "#c6ff3d" : undefined} />
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-medium text-white">{u.name}</div>
                <div className={cn("flex items-center gap-1.5 truncate text-xs", st.kind === "live" ? "text-neon-lime" : st.kind === "plan" ? "text-ember" : "text-night-500")}>
                  {st.kind === "live" ? <Radio className="h-3 w-3 shrink-0" /> : st.kind === "plan" ? <CalendarClock className="h-3 w-3 shrink-0" /> : null}
                  <span className="truncate">{st.text}</span>
                </div>
              </div>
              {st.kind === "live" && <span className="rounded-full bg-neon-lime/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-neon-lime">Live</span>}
            </button>
          </li>
        );
      })}
    </ul>
  );
}

function SpotCard({ spot, onClose, onUser }: { spot: Spot; onClose: () => void; onUser: (id: UserId) => void }) {
  const p = spot.place!;
  const ev = spot.event;
  const meta = LAYERS.find((l) => l.id === spot.layer)!;
  const realUsers = spot.layer === "popular" ? [] : spot.userIds;
  const plans = spot.layer === "planned" ? realUsers.map((u) => ({ u, plan: DEMO_STATUS[u]?.plans.find((x) => x.placeId === p.id) })) : [];
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }} className="absolute inset-x-3 bottom-3 z-[600] sm:left-auto sm:right-4 sm:top-4 sm:bottom-auto sm:w-[360px]">
      <div className="glass-strong overflow-hidden rounded-3xl shadow-2xl">
        <div className="relative h-32">
          <SmartImage srcs={placeImages(p, 700)} alt={p.name} color={placeColor(p)} className="absolute inset-0" />
          <div className="absolute inset-0 bg-gradient-to-t from-night-900 to-black/20" />
          <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold text-night-950" style={{ background: meta.color }}><meta.icon className="h-3 w-3" />{meta.label}</span>
          <button onClick={onClose} aria-label="Close" className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-full border border-white/15 bg-black/40 backdrop-blur-md"><X className="h-4 w-4" /></button>
        </div>
        <div className="p-4 pt-1">
          {ev ? (
            <>
              <h2 className="display text-2xl leading-tight text-white">{ev.title}</h2>
              <div className="mt-1 text-xs text-night-400">{eventCategory(ev.category).label} · {new Date(ev.date + "T12:00").toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" })} · {formatTime(ev.time)} · {ev.venue}</div>
              <div className="mt-2"><DemoBadge label="Sample event" /></div>
            </>
          ) : (
            <>
              <h2 className="display text-2xl leading-tight text-white">{p.name}</h2>
              <div className="mt-1 text-xs text-night-400">{p.kind} · {p.neighborhood}, {cityById(p.cityId)?.name}</div>
            </>
          )}
          {spot.layer === "popular" && <p className="mt-3 text-sm text-night-300">{spot.userIds.length} friends are going, planning or interested here.</p>}
          {plans.length > 0 && (
            <ul className="mt-3 space-y-1.5">
              {plans.map(({ u, plan }) => (
                <li key={u}><button onClick={() => onUser(u)} className="flex w-full items-center gap-2 text-left text-sm text-night-200 hover:text-white"><Avatar user={userById(u)} size={24} />{u === ME ? "You" : userById(u)?.name.split(" ")[0]} <span className="text-night-500">· {plan ? `${dayLabel(plan.dayOffset)} ${formatTime(plan.time)}` : u === ME ? "in your night plan (shared)" : "planned"}</span></button></li>
              ))}
            </ul>
          )}
          {spot.layer !== "planned" && realUsers.length > 0 && (
            <div className="mt-3 flex items-center gap-2">
              <AvatarStack ids={realUsers} />
              <span className="text-xs text-night-400">{realUsers.length} {realUsers.length === 1 ? "friend" : "friends"} {spot.layer === "events" ? "going or interested" : "interested"}</span>
            </div>
          )}
          <div className="mt-4 flex gap-2">
            <Link to={ev ? `/event/${ev.id}` : `/place/${p.id}`} className="btn btn-sm btn-primary flex-1">{ev ? "View event" : "View place"}</Link>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function Fit({ points, viewKey, fallback }: { points: [number, number][]; viewKey: string; fallback: { center: [number, number]; zoom: number } | null }) {
  const map = useMap();
  useEffect(() => {
    const t = setTimeout(() => map.invalidateSize(), 200);
    if (points.length > 1) map.flyToBounds(L.latLngBounds(points), { padding: [70, 70], duration: 1, maxZoom: 15 });
    else if (points.length === 1) map.flyTo(points[0], 14, { duration: 1 });
    else if (fallback) map.flyTo(fallback.center, fallback.zoom, { duration: 1 });
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [viewKey]);
  return null;
}

function ZoomBR() {
  const map = useMap();
  useEffect(() => {
    const c = L.control.zoom({ position: "bottomright" });
    c.addTo(map);
    return () => { c.remove(); };
  }, [map]);
  return null;
}
