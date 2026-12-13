import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Crosshair, EyeOff, Lock, MapPin, Pause, Play, Search, ShieldCheck, Users, X } from "lucide-react";
import type { ShareAudience } from "@/models";
import { myVisibleTo, useSocial, userById } from "@/store/social";
import { useUI } from "@/store/useStore";
import { PLACES } from "@/data/places";
import { CITIES, cityById } from "@/data/cities";
import { cn, timeAgo } from "@/lib/utils";
import { Avatar } from "./social";

export function Switch({ on, onChange, label, id }: { on: boolean; onChange: (v: boolean) => void; label: string; id?: string }) {
  return (
    <button
      id={id}
      role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)}
      className={cn("relative h-7 w-12 shrink-0 rounded-full transition-colors", on ? "bg-neon-lime" : "bg-night-600")}
    >
      <motion.span layout transition={{ type: "spring", stiffness: 600, damping: 35 }} className={cn("absolute top-1 h-5 w-5 rounded-full bg-white shadow", on ? "right-1" : "left-1")} />
    </button>
  );
}

/** Compact status bar with one-tap pause. Always visible on the Social Map. */
export function SharingStatusBar({ onOpenSettings, className }: { onOpenSettings: () => void; className?: string }) {
  const s = useSocial();
  const toast = useUI((u) => u.toast);
  const visible = myVisibleTo(s);
  const { enabled, paused, audience } = s.sharing;
  const state = !enabled ? "off" : paused ? "paused" : audience === "nobody" ? "nobody" : !s.mySpot ? "nospot" : "on";
  const text = {
    off: "Location sharing is off",
    paused: "Sharing paused, nobody can see you",
    nobody: "Sharing with nobody",
    nospot: "Sharing on, but no spot set",
    on: `Visible to ${visible.length} friend${visible.length === 1 ? "" : "s"} at ${s.mySpot?.label}`,
  }[state];
  return (
    <div className={cn("glass-strong flex items-center gap-3 rounded-2xl p-2 pl-3", className)}>
      <span className={cn("relative grid h-8 w-8 shrink-0 place-items-center rounded-full", state === "on" ? "bg-neon-lime/15 text-neon-lime" : "bg-white/[0.06] text-night-300")}>
        {state === "on" ? <MapPin className="h-4 w-4" /> : state === "paused" ? <Pause className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
        {state === "on" && <span className="absolute inset-0 animate-ping rounded-full bg-neon-lime/20" />}
      </span>
      <button onClick={onOpenSettings} className="min-w-0 flex-1 text-left">
        <div className="truncate text-sm font-medium text-white">{text}</div>
        <div className="text-[11px] text-night-400">Privacy settings · tap to change</div>
      </button>
      {enabled && (
        <button
          onClick={() => { s.togglePause(); toast({ title: paused ? "Sharing resumed" : "Sharing paused", body: paused ? "Friends you chose can see your spot again" : "Nobody can see your location", tone: "neutral" }); }}
          className={cn("btn btn-sm shrink-0", paused ? "btn-volt" : "btn-ghost")}
          aria-label={paused ? "Resume sharing" : "Pause sharing"}
        >
          {paused ? <><Play className="h-4 w-4" /> Resume</> : <><Pause className="h-4 w-4" /> Pause</>}
        </button>
      )}
      {!enabled && <button onClick={onOpenSettings} className="btn btn-sm btn-ghost shrink-0">Set up</button>}
    </div>
  );
}

/** Full location-sharing settings. */
export function PrivacyPanel() {
  const s = useSocial();
  const toast = useUI((u) => u.toast);
  const { enabled, paused, audience, selectedIds, sharePlans } = s.sharing;
  const [q, setQ] = useState("");
  const [locating, setLocating] = useState(false);
  const visible = myVisibleTo(s);

  const matches = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return [];
    return PLACES.filter((p) => `${p.name} ${cityById(p.cityId)?.name} ${p.neighborhood}`.toLowerCase().includes(t)).slice(0, 6);
  }, [q]);

  function useDevice() {
    if (!("geolocation" in navigator)) return toast({ title: "Location isn't available", body: "Pick a venue instead", tone: "neutral" });
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        // Round to 2 decimals (~1 km) so an exact position is never stored.
        const lat = Math.round(pos.coords.latitude * 100) / 100;
        const lng = Math.round(pos.coords.longitude * 100) / 100;
        const nearest = [...CITIES].sort((a, b) => dist(a.center, [lat, lng]) - dist(b.center, [lat, lng]))[0];
        s.setSpot({ label: `Near ${nearest.name} (approx.)`, cityId: nearest.id, coords: [lat, lng], source: "approximate-device", at: Date.now() });
        toast({ title: "Approximate spot set", body: "Rounded to about 1 km. Exact location is never saved.", tone: "volt" });
      },
      () => { setLocating(false); toast({ title: "Couldn't get your location", body: "Permission denied or unavailable. Pick a venue instead.", tone: "neutral" }); },
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 600000 },
    );
  }

  const audiences: { id: ShareAudience; label: string; icon: typeof Users }[] = [
    { id: "all", label: "All friends", icon: Users },
    { id: "selected", label: "Selected", icon: ShieldCheck },
    { id: "nobody", label: "Nobody", icon: Lock },
  ];

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between gap-4 rounded-2xl border border-white/10 p-4">
        <div>
          <label htmlFor="share-switch" className="text-sm font-medium text-white">Share my location</label>
          <p className="mt-1 text-xs leading-relaxed text-night-400">Off by default. When on, the friends you choose see the venue you pick, never your exact position.</p>
        </div>
        <Switch id="share-switch" on={enabled} label="Share my location" onChange={(v) => { s.setSharing({ enabled: v, paused: false }); toast({ title: v ? "Location sharing on" : "Location sharing off", body: v ? "Choose who can see you and where you are" : "Nobody can see your location", tone: v ? "volt" : "neutral" }); }} />
      </div>

      <fieldset disabled={!enabled} className={cn("space-y-5 transition", !enabled && "pointer-events-none opacity-40")}>
        <div>
          <div className="eyebrow mb-2">Who can see it</div>
          <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Who can see your location">
            {audiences.map((a) => (
              <button key={a.id} role="radio" aria-checked={audience === a.id} onClick={() => s.setSharing({ audience: a.id })}
                className={cn("flex flex-col items-center gap-1.5 rounded-2xl border p-3 text-xs transition", audience === a.id ? "border-volt bg-volt/15 text-white" : "border-white/10 text-night-300 hover:border-white/25")}>
                <a.icon className="h-4 w-4" />{a.label}
              </button>
            ))}
          </div>
          {audience === "selected" && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {s.friends.map((id) => {
                const on = selectedIds.includes(id);
                return (
                  <button key={id} aria-pressed={on} onClick={() => s.setSharing({ selectedIds: on ? selectedIds.filter((x) => x !== id) : [...selectedIds, id] })}
                    className={cn("chip h-8 pl-1 text-xs", on && "chip-on")}>
                    <Avatar user={userById(id)} size={22} />{userById(id)?.name.split(" ")[0]}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div>
          <div className="eyebrow mb-2">Where you are</div>
          {s.mySpot ? (
            <div className="flex items-center gap-3 rounded-2xl border border-neon-lime/25 bg-neon-lime/[0.05] p-3">
              <MapPin className="h-4 w-4 shrink-0 text-neon-lime" />
              <div className="min-w-0 flex-1 text-sm">
                <div className="truncate text-white">{s.mySpot.label}</div>
                <div className="text-[11px] text-night-400">{s.mySpot.source === "venue" ? "Venue-level" : "Approximate, ~1 km"} · set {timeAgo(s.mySpot.at)}</div>
              </div>
              <button onClick={() => s.setSpot(null)} aria-label="Clear my spot" className="grid h-8 w-8 place-items-center rounded-full text-night-400 hover:bg-white/10 hover:text-white"><X className="h-4 w-4" /></button>
            </div>
          ) : (
            <p className="text-xs text-night-400">No spot set. Pick a venue or use an approximate location.</p>
          )}
          <div className="relative mt-3">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-night-400" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="I'm at… (search a venue)" aria-label="Search a venue to share" className="input h-10 pl-10" />
          </div>
          {matches.length > 0 && (
            <ul className="mt-2 overflow-hidden rounded-xl border border-white/10">
              {matches.map((p) => (
                <li key={p.id}>
                  <button className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-sm hover:bg-white/5"
                    onClick={() => { s.setSpot({ label: p.name, cityId: p.cityId, coords: p.coords, placeId: p.id, source: "venue", at: Date.now() }); setQ(""); toast({ title: "Spot set", body: p.name, tone: "volt" }); }}>
                    <span className="truncate text-white">{p.name}</span><span className="shrink-0 text-xs text-night-400">{cityById(p.cityId)?.name}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          <button onClick={useDevice} disabled={locating} className="btn btn-sm btn-ghost mt-3 w-full"><Crosshair className="h-4 w-4" />{locating ? "Locating…" : "Use approximate location (~1 km)"}</button>
        </div>

        <button
          onClick={() => s.togglePause()}
          className={cn("btn btn-md w-full", paused ? "btn-volt" : "btn-ghost border-neon-pink/30 text-neon-pink")}
        >
          {paused ? <><Play className="h-4 w-4" /> Resume sharing</> : <><Pause className="h-4 w-4" /> Pause sharing now</>}
        </button>
      </fieldset>

      <div className="flex items-start justify-between gap-4 rounded-2xl border border-white/10 p-4">
        <div>
          <label htmlFor="plans-switch" className="text-sm font-medium text-white">Share my plans with friends</label>
          <p className="mt-1 text-xs text-night-400">Shows the stops in your current night plan as planned destinations on the Social Map. Separate from location.</p>
        </div>
        <Switch id="plans-switch" on={sharePlans} label="Share my plans" onChange={(v) => s.setSharing({ sharePlans: v })} />
      </div>

      <div className="rounded-2xl bg-white/[0.03] p-4 text-xs leading-relaxed text-night-400">
        <div className="mb-1.5 flex items-center gap-2 font-medium text-night-200"><ShieldCheck className="h-4 w-4 text-neon-lime" /> Right now</div>
        {visible.length && s.mySpot
          ? <>Your spot <b className="text-white">{s.mySpot.label}</b> would be visible to {visible.map((id) => userById(id)?.name.split(" ")[0]).slice(0, 5).join(", ")}{visible.length > 5 ? ` and ${visible.length - 5} more` : ""}.</>
          : <>Nobody can see your location.</>}
        <div className="mt-2">This preview has no server: your settings and spot are stored only in this browser and are not sent to anyone. Friends here are demo accounts.</div>
      </div>
    </div>
  );
}

function dist(a: [number, number], b: [number, number]) {
  return (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2;
}

