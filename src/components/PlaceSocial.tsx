import { useState } from "react";
import { Link } from "react-router-dom";
import { CalendarClock, CalendarDays, Check, MapPinCheck, Radio, Star } from "lucide-react";
import type { Place } from "@/types";
import { useSocial, userById } from "@/store/social";
import { useUI } from "@/store/useStore";
import { DEMO_STATUS } from "@/data/demo/users";
import { events } from "@/services/events";
import { cn, dayLabel, formatTime, shortDate, todayISO } from "@/lib/utils";
import { Avatar } from "./social";
import { CheckInSheet } from "./CheckInSheet";

/** Visited / interested / check-in, plus which friends are into this place. */
export function PlaceSocial({ place }: { place: Place }) {
  const s = useSocial();
  const toast = useUI((u) => u.toast);
  const [checkin, setCheckin] = useState(false);
  const visited = s.visited.includes(place.id);
  const interested = s.interested.includes(place.id);

  const rows: { id: string; label: string; icon: typeof Radio; color: string }[] = [];
  for (const id of s.friends) {
    const st = DEMO_STATUS[id];
    if (!st) continue;
    if (st.live?.label === place.name) rows.push({ id, label: `Here now · ${st.live.minutesAgo}m ago`, icon: Radio, color: "text-neon-lime" });
    const plan = st.plans.find((p) => p.placeId === place.id);
    if (plan) rows.push({ id, label: `Planned · ${dayLabel(plan.dayOffset)} ${formatTime(plan.time)}`, icon: CalendarClock, color: "text-ember" });
    if (st.interested.includes(place.id)) rows.push({ id, label: "Interested", icon: Star, color: "text-neon-cyan" });
  }
  const evs = events.list({ cityId: place.cityId, from: todayISO() }).filter((e) => e.placeId === place.id);

  return (
    <div className="rounded-3xl border border-white/[0.07] bg-night-850 p-5">
      <div className="grid grid-cols-3 gap-2">
        <button aria-pressed={visited} onClick={() => { const on = s.markVisited(place.id); if (!on) toast({ title: "Removed from explored", body: place.name, tone: "neutral" }); }}
          className={cn("flex flex-col items-center gap-1.5 rounded-2xl border p-3 text-xs transition", visited ? "border-neon-lime/50 bg-neon-lime/10 text-neon-lime" : "border-white/10 text-night-200 hover:border-white/25")}>
          <Check className="h-4 w-4" />{visited ? "Been here" : "I've been"}
        </button>
        <button aria-pressed={interested} onClick={() => { const on = s.toggleInterested(place.id); toast({ title: on ? "Marked interested" : "Removed from interested", body: on ? "Saved to your profile and the Social Map" : place.name, tone: on ? "volt" : "neutral" }); }}
          className={cn("flex flex-col items-center gap-1.5 rounded-2xl border p-3 text-xs transition", interested ? "border-neon-cyan/50 bg-neon-cyan/10 text-neon-cyan" : "border-white/10 text-night-200 hover:border-white/25")}>
          <Star className={cn("h-4 w-4", interested && "fill-current")} />Interested
        </button>
        <button onClick={() => setCheckin(true)} className="flex flex-col items-center gap-1.5 rounded-2xl border border-white/10 p-3 text-xs text-night-200 transition hover:border-white/25">
          <MapPinCheck className="h-4 w-4" />Check in
        </button>
      </div>

      <div className="mt-5">
        <div className="eyebrow mb-2">Friends & this place</div>
        {rows.length ? (
          <ul className="space-y-2">
            {rows.map((r, i) => (
              <li key={r.id + i}>
                <Link to={`/u/${r.id}`} className="flex items-center gap-3 rounded-xl p-1 hover:bg-white/5">
                  <Avatar user={userById(r.id)} size={30} />
                  <span className="flex-1 truncate text-sm text-white">{userById(r.id)?.name}</span>
                  <span className={cn("inline-flex shrink-0 items-center gap-1 text-[11px]", r.color)}><r.icon className="h-3 w-3" />{r.label}</span>
                </Link>
              </li>
            ))}
            <li className="pt-1 text-[10px] uppercase tracking-widest text-night-500">Sample data from demo accounts</li>
          </ul>
        ) : <p className="text-xs text-night-400">None of your friends have shared plans here yet.</p>}
      </div>

      {evs.length > 0 && (
        <div className="mt-5">
          <div className="eyebrow mb-2">Events here</div>
          {evs.map((e) => (
            <Link key={e.id} to={`/event/${e.id}`} className="flex items-center gap-2 rounded-xl p-1.5 text-sm text-night-200 hover:bg-white/5 hover:text-white">
              <CalendarDays className="h-4 w-4 shrink-0 text-neon-pink" /><span className="flex-1 truncate">{e.title}</span><span className="shrink-0 text-xs text-night-500">{shortDate(e.date)} · sample</span>
            </Link>
          ))}
        </div>
      )}
      <CheckInSheet open={checkin} onClose={() => setCheckin(false)} placeId={place.id} />
    </div>
  );
}
