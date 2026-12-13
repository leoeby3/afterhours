import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { MapPinCheck, Sparkles, Trophy } from "lucide-react";
import type { UserId } from "@/models";
import { ME, useMyStats, useSocial } from "@/store/social";
import { ActivityCard, Avatar, DemoNote, ProfilePreview } from "@/components/social";
import { CheckInSheet } from "@/components/CheckInSheet";
import { Container, EmptyState, Page } from "@/components/ui";
import { cn } from "@/lib/utils";

type Filter = "all" | "friends" | "me";

export default function Feed() {
  const s = useSocial();
  const stats = useMyStats();
  const [filter, setFilter] = useState<Filter>("all");
  const [preview, setPreview] = useState<UserId | null>(null);
  const [checkin, setCheckin] = useState(false);

  const items = useMemo(() => s.feed
    .filter((i) => i.userId === ME || s.friends.includes(i.userId))
    .filter((i) => filter === "all" || (filter === "me" ? i.userId === ME : i.userId !== ME))
    .sort((a, b) => b.at - a.at), [s.feed, s.friends, filter]);

  return (
    <Page>
      <Container className="pt-28 lg:pt-36">
        <div className="grid gap-10 lg:grid-cols-[1fr_320px]">
          <div className="mx-auto w-full max-w-2xl lg:mx-0">
            <div className="eyebrow mb-3">Activity</div>
            <h1 className="display text-5xl text-white sm:text-6xl">The feed</h1>
            <p className="mt-3 text-night-300">Plans, discoveries, check-ins and wins from you and your friends.</p>

            <button onClick={() => setCheckin(true)} className="glass mt-8 flex w-full items-center gap-3 rounded-3xl p-3 pl-4 text-left transition hover:border-white/20">
              <Avatar user={s.me} size={40} />
              <span className="flex-1 text-sm text-night-400">Out somewhere good? Check in…</span>
              <span className="btn btn-sm btn-ember"><MapPinCheck className="h-4 w-4" /> Check in</span>
            </button>

            <div className="mt-6 flex gap-2" role="tablist" aria-label="Filter feed">
              {(["all", "friends", "me"] as Filter[]).map((f) => (
                <button key={f} role="tab" aria-selected={filter === f} onClick={() => setFilter(f)} className={cn("chip", filter === f && "chip-on")}>
                  {f === "all" ? "Everything" : f === "friends" ? "Friends" : "Just me"}
                </button>
              ))}
            </div>

            <div className="mt-5 space-y-4">
              {items.map((i) => <ActivityCard key={i.id} item={i} onUser={(id) => id !== ME && setPreview(id)} />)}
              {!items.length && (
                <EmptyState icon={<Sparkles className="h-6 w-6" />} title={filter === "me" ? "Nothing from you yet" : "Quiet in here"} body={filter === "me" ? "Check in somewhere, save a place or plan a night and it shows up here." : "Add friends to see what they're up to."}>
                  {filter === "me" ? <button className="btn btn-md btn-ember" onClick={() => setCheckin(true)}>Check in</button> : <Link to="/friends?tab=find" className="btn btn-md btn-volt">Find people</Link>}
                </EmptyState>
              )}
            </div>
          </div>

          <aside className="space-y-4 lg:sticky lg:top-28 lg:self-start">
            <div className="glass rounded-3xl p-5">
              <div className="flex items-center gap-3">
                <Avatar user={s.me} size={48} />
                <div><div className="font-medium text-white">{s.me.name}</div><div className="text-xs text-night-400">@{s.me.username}</div></div>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                {[["Week pts", stats.weekPoints], ["Places", stats.placesExplored], ["Cities", stats.citiesVisited]].map(([l, v]) => (
                  <div key={l} className="rounded-2xl bg-white/[0.04] p-2.5"><div className="display text-2xl text-white">{v}</div><div className="text-[10px] uppercase tracking-wider text-night-400">{l}</div></div>
                ))}
              </div>
              <Link to="/leaderboards" className="btn btn-sm btn-ghost mt-4 w-full"><Trophy className="h-4 w-4" /> Leaderboards</Link>
            </div>
            <DemoNote>Posts marked “Sample post” come from demo accounts. Likes and comments you add are saved on this device; nobody else is notified.</DemoNote>
          </aside>
        </div>
      </Container>
      <ProfilePreview userId={preview} onClose={() => setPreview(null)} />
      <CheckInSheet open={checkin} onClose={() => setCheckin(false)} />
    </Page>
  );
}

