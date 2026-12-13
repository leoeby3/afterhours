import { useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { Crown, Trophy } from "lucide-react";
import type { UserId, UserStats } from "@/models";
import { ME, allUsers, badgesFor, statsFor, useMyStats, useSocial, userById } from "@/store/social";
import { cityById } from "@/data/cities";
import { ACHIEVEMENTS, POINTS, POINT_RULES } from "@/lib/achievements";
import { CityPicker } from "@/components/CityPicker";
import { Avatar, DemoNote } from "@/components/social";
import { BadgeGrid } from "@/components/BadgeGrid";
import { Container, DemoBadge, Page } from "@/components/ui";
import { cn } from "@/lib/utils";

type Metric = "week" | "places" | "cities" | "events" | "social" | "city" | "total";
const METRICS: { id: Metric; label: string; unit: string }[] = [
  { id: "week", label: "This week", unit: "pts" },
  { id: "places", label: "Places explored", unit: "places" },
  { id: "cities", label: "Cities visited", unit: "cities" },
  { id: "events", label: "Events", unit: "events" },
  { id: "social", label: "Social activity", unit: "pts" },
  { id: "city", label: "By city", unit: "pts" },
  { id: "total", label: "All time", unit: "pts" },
];

const WEEK = 7 * 86400000;

export default function Leaderboards() {
  const s = useSocial();
  const mine = useMyStats();
  const [params, setParams] = useSearchParams();
  const set = (k: string, v: string | null) => { const n = new URLSearchParams(params); if (v) n.set(k, v); else n.delete(k); setParams(n, { replace: true }); };
  const metric = (params.get("metric") as Metric) || "week";
  const scope = params.get("scope") || "friends";
  const groupId = params.get("group") || s.groups[0]?.id;
  const cityId = params.get("city") || s.me.favoriteCities[0] || "austin";

  const social = useMemo(() => {
    const out: Record<string, number> = {};
    const now = Date.now();
    for (const i of s.feed) {
      if (now - i.at > WEEK) continue;
      out[i.userId] = (out[i.userId] ?? 0) + 10;
      i.likes.forEach((l) => (out[l] = (out[l] ?? 0) + 2));
      i.comments.forEach((c) => (out[c.userId] = (out[c.userId] ?? 0) + 4));
    }
    return out;
  }, [s.feed]);

  const value = (id: UserId, st: UserStats) => {
    switch (metric) {
      case "week": return st.weekPoints;
      case "places": return st.placesExplored;
      case "cities": return st.citiesVisited;
      case "events": return st.eventsAttended;
      case "social": return social[id] ?? 0;
      case "city": return st.cityPoints[cityId] ?? 0;
      case "total": return st.totalPoints;
    }
  };

  const group = s.groups.find((g) => g.id === groupId);
  const pool: UserId[] = scope === "everyone" ? allUsers().map((u) => u.id) : scope === "group" ? (group?.memberIds ?? []) : s.friends;
  const rows = [...new Set([ME, ...pool])]
    .map((id) => ({ id, v: value(id, statsFor(id, mine)) }))
    .filter((r) => metric !== "city" || r.v > 0 || r.id === ME)
    .sort((a, b) => b.v - a.v || (a.id === ME ? -1 : 1));
  const myRank = rows.findIndex((r) => r.id === ME) + 1;
  const unit = METRICS.find((m) => m.id === metric)!.unit;
  const top = rows.slice(0, 3);
  const max = Math.max(1, rows[0]?.v ?? 1);

  return (
    <Page>
      <Container className="pt-28 lg:pt-36">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <div className="eyebrow mb-3 flex items-center gap-2">Rankings <DemoBadge label="Demo accounts" /></div>
            <h1 className="display text-5xl text-white sm:text-6xl">Leaderboards</h1>
          </div>
          <div className="glass flex items-center gap-4 rounded-2xl px-5 py-3">
            <Avatar user={s.me} size={40} />
            <div><div className="text-xs text-night-400">Your rank</div><div className="display text-3xl text-white">#{myRank}<span className="ml-1 text-base text-night-400">of {rows.length}</span></div></div>
            <div className="border-l border-white/10 pl-4"><div className="text-xs text-night-400">This week</div><div className="display text-3xl text-ember">{mine.weekPoints}<span className="ml-1 text-base text-night-400">pts</span></div></div>
          </div>
        </div>

        <div className="no-scrollbar mt-8 flex gap-2 overflow-x-auto" role="tablist" aria-label="Ranking">
          {METRICS.map((m) => <button key={m.id} role="tab" aria-selected={metric === m.id} onClick={() => set("metric", m.id === "week" ? null : m.id)} className={cn("chip", metric === m.id && "chip-on")}>{m.label}</button>)}
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {[["friends", "Friends"], ["group", "Friend group"], ["everyone", "Everyone"]].map(([id, l]) => (
            <button key={id} onClick={() => set("scope", id === "friends" ? null : id)} className={cn("rounded-full px-3 py-1.5 text-xs transition", scope === id ? "bg-volt text-white" : "text-night-300 hover:bg-white/5 hover:text-white")}>{l}</button>
          ))}
          {scope === "group" && (
            s.groups.length ? (
              <select value={groupId} onChange={(e) => set("group", e.target.value)} aria-label="Choose a friend group" className="input h-8 w-auto rounded-full py-0 text-xs">
                {s.groups.map((g) => <option key={g.id} value={g.id}>{g.emoji} {g.name}</option>)}
              </select>
            ) : <Link to="/friends?tab=groups" className="text-xs text-volt-soft underline">Create a group first</Link>
          )}
          {metric === "city" && <CityPicker value={cityId} onChange={(id) => set("city", id)} size="sm" className="w-56" />}
        </div>

        <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_360px]">
          <div>
            {rows.length >= 3 && (
              <div className="mb-8 grid grid-cols-3 items-end gap-3">
                {[top[1], top[0], top[2]].map((r, i) => {
                  const place = i === 1 ? 1 : i === 0 ? 2 : 3;
                  const u = userById(r.id)!;
                  return (
                    <motion.div key={r.id + metric} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: place * 0.08 }} className="flex flex-col items-center text-center">
                      <Link to={r.id === ME ? "/profile" : `/u/${r.id}`} className="relative">
                        {place === 1 && <Crown className="absolute -top-6 left-1/2 h-6 w-6 -translate-x-1/2 text-[#ffd166]" />}
                        <Avatar user={u} size={place === 1 ? 76 : 60} ring={place === 1 ? "#ffd166" : place === 2 ? "#cfd3dc" : "#d99060"} />
                      </Link>
                      <div className="mt-3 max-w-full truncate text-sm font-medium text-white">{r.id === ME ? "You" : u.name.split(" ")[0]}</div>
                      <div className="text-xs text-night-400">{r.v} {unit}</div>
                      <div className={cn("mt-3 w-full rounded-t-2xl border border-b-0 border-white/10 bg-gradient-to-b pt-3 text-center", place === 1 ? "h-28 from-[#ffd166]/25" : place === 2 ? "h-20 from-white/15" : "h-14 from-[#d99060]/20")}>
                        <span className="display text-3xl text-white/80">{place}</span>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
            <ol className="space-y-1.5">
              {rows.map((r, i) => {
                const u = userById(r.id)!;
                return (
                  <motion.li layout key={r.id} className={cn("flex items-center gap-3 rounded-2xl p-2.5 pr-4", r.id === ME ? "border border-volt/40 bg-volt/10" : "hover:bg-white/[0.03]")}>
                    <span className={cn("w-8 text-center font-mono text-sm", i < 3 ? "text-white" : "text-night-500")}>{i + 1}</span>
                    <Link to={r.id === ME ? "/profile" : `/u/${r.id}`} className="flex min-w-0 flex-1 items-center gap-3">
                      <Avatar user={u} size={38} />
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm font-medium text-white">{r.id === ME ? `${u.name} (you)` : u.name}</div>
                        <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/[0.06]"><motion.div initial={{ width: 0 }} animate={{ width: `${(r.v / max) * 100}%` }} transition={{ duration: 0.7, delay: Math.min(i, 10) * 0.03 }} className="h-full rounded-full bg-gradient-to-r from-volt to-ember" /></div>
                      </div>
                    </Link>
                    <span className="w-20 text-right text-sm tabular-nums text-white">{r.v} <span className="text-xs text-night-500">{unit}</span></span>
                  </motion.li>
                );
              })}
            </ol>
            {scope === "group" && group && !group.memberIds.length && <p className="mt-4 text-sm text-night-400">This group has no members yet.</p>}
            {metric === "city" && rows.length <= 1 && <p className="mt-4 text-sm text-night-400">No one in this list has points in {cityById(cityId)?.name} yet.</p>}
            <DemoNote className="mt-6">Rankings mix your real activity on this device with sample stats for demo accounts. Social activity counts posts, likes and comments in the last 7 days.</DemoNote>
          </div>

          <aside className="space-y-6">
            <div className="glass rounded-3xl p-5">
              <div className="mb-4 flex items-center gap-2 text-sm font-medium text-white"><Trophy className="h-4 w-4 text-ember" /> How to earn points</div>
              <ul className="space-y-3">
                {POINT_RULES.map((r) => (
                  <li key={r.kind} className="flex items-start justify-between gap-3">
                    <div><div className="text-sm text-white">{r.label}</div><div className="text-xs text-night-400">{r.detail}</div></div>
                    <span className="shrink-0 rounded-full bg-ember/15 px-2.5 py-1 text-xs font-semibold text-ember">+{POINTS[r.kind]}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="glass rounded-3xl p-5">
              <div className="mb-4 text-sm font-medium text-white">Your badges · {s.badges.length}/{ACHIEVEMENTS.length}</div>
              <BadgeGrid earned={badgesFor(ME, s.badges)} stats={mine} />
            </div>
          </aside>
        </div>
      </Container>
    </Page>
  );
}
