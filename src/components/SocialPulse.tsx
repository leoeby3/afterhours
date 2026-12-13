import { Link } from "react-router-dom";
import { ArrowUpRight, CalendarDays, Radar, Trophy, Users } from "lucide-react";
import { useMyStats, useSocial, userById } from "@/store/social";
import { DEMO_STATS } from "@/data/demo/users";
import { events } from "@/services/events";
import { cityById } from "@/data/cities";
import { Avatar, AvatarStack, friendStatusLine } from "./social";
import { Container, DemoBadge, SectionHeader } from "./ui";
import { formatTime, shortDate, todayISO } from "@/lib/utils";

/** Home-page strip: friends out tonight, upcoming events, weekly ranking. */
export function SocialPulse() {
  const friends = useSocial((s) => s.friends);
  const rsvps = useSocial((s) => s.rsvps);
  const mine = useMyStats();
  const live = friends.filter((id) => friendStatusLine(id).kind === "live");
  const upcoming = events.list({ from: todayISO() }).filter((e) => e.goingIds.some((g) => friends.includes(g)) || rsvps[e.id]).slice(0, 3);
  const board = [...friends.map((id) => ({ id, v: DEMO_STATS[id]?.weekPoints ?? 0 })), { id: "me", v: mine.weekPoints }].sort((a, b) => b.v - a.v);
  const myRank = board.findIndex((r) => r.id === "me") + 1;

  return (
    <section className="py-16 sm:py-20">
      <Container>
        <SectionHeader eyebrow="With your people" title={<>Who's <span className="italic text-gradient">out</span> tonight</>} to="/social-map" linkLabel="Open social map">
          <DemoBadge label="Sample data" />
        </SectionHeader>
        <div className="grid gap-4 lg:grid-cols-3">
          <Link to="/social-map" className="glass group rounded-3xl p-6 transition hover:border-white/20">
            <div className="flex items-center justify-between"><span className="inline-flex items-center gap-2 text-sm text-neon-lime"><Radar className="h-4 w-4" /> {live.length} friends sharing</span><ArrowUpRight className="h-4 w-4 text-night-400 transition group-hover:text-white" /></div>
            <ul className="mt-5 space-y-3">
              {live.slice(0, 3).map((id) => (
                <li key={id} className="flex items-center gap-3"><Avatar user={userById(id)} size={36} ring="#c6ff3d" /><div className="min-w-0"><div className="truncate text-sm text-white">{userById(id)?.name}</div><div className="truncate text-xs text-night-400">{friendStatusLine(id).text}</div></div></li>
              ))}
              {!live.length && <li className="text-sm text-night-400">No friends are sharing right now.</li>}
            </ul>
          </Link>
          <Link to="/events" className="glass group rounded-3xl p-6 transition hover:border-white/20">
            <div className="flex items-center justify-between"><span className="inline-flex items-center gap-2 text-sm text-neon-pink"><CalendarDays className="h-4 w-4" /> Friends are going</span><ArrowUpRight className="h-4 w-4 text-night-400 transition group-hover:text-white" /></div>
            <ul className="mt-5 space-y-3">
              {upcoming.map((e) => (
                <li key={e.id} className="flex items-center justify-between gap-3">
                  <div className="min-w-0"><div className="truncate text-sm text-white">{e.title}</div><div className="truncate text-xs text-night-400">{shortDate(e.date)} · {formatTime(e.time)} · {cityById(e.cityId)?.name}</div></div>
                  <AvatarStack ids={e.goingIds.filter((g) => friends.includes(g))} size={22} max={2} />
                </li>
              ))}
              {!upcoming.length && <li className="text-sm text-night-400">Browse sample events across every city.</li>}
            </ul>
          </Link>
          <Link to="/leaderboards" className="glass group rounded-3xl p-6 transition hover:border-white/20">
            <div className="flex items-center justify-between"><span className="inline-flex items-center gap-2 text-sm text-ember"><Trophy className="h-4 w-4" /> This week</span><ArrowUpRight className="h-4 w-4 text-night-400 transition group-hover:text-white" /></div>
            <div className="mt-5 flex items-end gap-4">
              <div className="display text-6xl text-white">#{myRank}</div>
              <div className="pb-2 text-sm text-night-300">of {board.length} friends<div className="text-xs text-night-500">{mine.weekPoints} pts this week</div></div>
            </div>
            <div className="mt-4 inline-flex items-center gap-2 text-xs text-night-400"><Users className="h-3.5 w-3.5" /> Explore, check in and plan nights to climb</div>
          </Link>
        </div>
      </Container>
    </section>
  );
}
