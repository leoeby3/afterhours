import { useMemo, useRef, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { CalendarClock, Camera, GraduationCap, Home, MapPin, RotateCcw, Settings2, Star, Trash2, UserX, X } from "lucide-react";
import type { UserId } from "@/models";
import { ME, badgesFor, statsFor, useMyStats, useSocial, userById } from "@/store/social";
import { useUI } from "@/store/useStore";
import { DEMO_STATUS } from "@/data/demo/users";
import { placeById } from "@/data/places";
import { cityById } from "@/data/cities";
import { events } from "@/services/events";
import { CityPicker } from "@/components/CityPicker";
import { ActivityCard, Avatar, AvatarStack, FriendButton, Sheet } from "@/components/social";
import { BadgeGrid } from "@/components/BadgeGrid";
import { PlaceRow } from "@/components/cards";
import { Container, DemoBadge, EmptyState, Page } from "@/components/ui";
import { ACHIEVEMENTS } from "@/lib/achievements";
import { cn, dayLabel, formatTime, shortDate } from "@/lib/utils";

export default function Profile() {
  const { userId } = useParams();
  const id: UserId = userId ?? ME;
  const isMe = id === ME;
  const s = useSocial();
  const mine = useMyStats();
  const [params, setParams] = useSearchParams();
  const editing = isMe && params.get("edit") === "1";
  const u = userById(id);

  if (!u) return <Page><Container className="pt-36"><EmptyState icon={<UserX className="h-6 w-6" />} title="Profile not found" body="This account doesn't exist."><Link to="/friends?tab=find" className="btn btn-md btn-ghost">Find people</Link></EmptyState></Container></Page>;

  const stats = statsFor(id, mine);
  const badges = badgesFor(id, s.badges);
  const isFriend = s.friends.includes(id);
  const activity = s.feed.filter((i) => i.userId === id).sort((a, b) => b.at - a.at).slice(0, 6);
  const st = DEMO_STATUS[id];

  const statCards: [string, number][] = [
    ["Total points", stats.totalPoints], ["This week", stats.weekPoints], ["Places explored", stats.placesExplored],
    ["Cities visited", stats.citiesVisited], ["Events", stats.eventsAttended], ["Plans made", stats.plansCreated],
  ];

  return (
    <Page>
      <div className="relative h-56 overflow-hidden sm:h-64" style={{ background: `radial-gradient(120% 140% at 20% 0%, ${u.avatarHue[0]}55, transparent 60%), radial-gradient(120% 140% at 90% 10%, ${u.avatarHue[1]}44, transparent 60%)` }}>
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-night-900" />
      </div>
      <Container className="-mt-24 relative">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex items-end gap-5">
            <Avatar user={u} size={112} ring={u.avatarHue[0]} />
            <div className="pb-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="display text-4xl text-white sm:text-5xl">{u.name}</h1>
                {u.isDemo && <DemoBadge label="Demo account" />}
              </div>
              <div className="mt-1 text-night-300">@{u.username}</div>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {isMe ? (
              <>
                <button className="btn btn-md btn-primary" onClick={() => setParams({ edit: "1" })}>Edit profile</button>
                <Link to="/social-map?privacy=1" className="btn btn-md btn-ghost"><Settings2 className="h-4 w-4" /> Location privacy</Link>
              </>
            ) : <FriendButton userId={id} size="md" />}
          </div>
        </div>

        <div className="mt-6 max-w-2xl space-y-3">
          {u.bio ? <p className="text-lg leading-relaxed text-night-100">{u.bio}</p> : isMe && <button onClick={() => setParams({ edit: "1" })} className="text-sm text-night-400 underline hover:text-white">Add a bio</button>}
          <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-night-300">
            {u.university && <span className="inline-flex items-center gap-1.5"><GraduationCap className="h-4 w-4 text-night-400" />{u.university}</span>}
            {u.hometown && <span className="inline-flex items-center gap-1.5"><Home className="h-4 w-4 text-night-400" />{u.hometown}</span>}
            <span className="text-night-500">Joined {new Date(u.joinedAt).toLocaleDateString(undefined, { month: "long", year: "numeric" })}</span>
          </div>
          {u.favoriteCities.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-1">
              {u.favoriteCities.map((c) => <Link key={c} to={`/city/${c}`} className="chip h-8 text-xs"><MapPin className="h-3 w-3" />{cityById(c)?.name}</Link>)}
            </div>
          )}
        </div>

        <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {statCards.map(([l, v]) => (
            <div key={l} className="glass rounded-2xl p-4"><div className="display text-3xl text-white">{v}</div><div className="mt-1 text-xs text-night-400">{l}</div></div>
          ))}
        </div>
        {!isMe && <p className="mt-2 text-xs text-night-500">Sample stats for a demo account.</p>}

        <div className="mt-12 grid gap-12 lg:grid-cols-[1fr_360px]">
          <div className="space-y-12">
            {isFriend && st && (
              <section>
                <h2 className="display mb-4 text-2xl text-white">Shared plans</h2>
                {st.plans.length ? (
                  <div className="space-y-2">
                    {st.plans.map((p) => {
                      const place = placeById(p.placeId)!;
                      return <PlaceRow key={p.placeId} place={place} showCity right={<span className="flex shrink-0 items-center gap-1.5 text-xs text-ember"><CalendarClock className="h-3.5 w-3.5" />{dayLabel(p.dayOffset)} · {formatTime(p.time)}</span>} />;
                    })}
                  </div>
                ) : <p className="text-sm text-night-400">No upcoming plans shared.</p>}
                <h3 className="mb-3 mt-8 text-sm font-medium text-night-200">Favorite destinations</h3>
                <div className="space-y-2">{st.interested.map((pid) => <PlaceRow key={pid} place={placeById(pid)!} showCity right={<Star className="h-4 w-4 shrink-0 fill-neon-cyan text-neon-cyan" />} />)}</div>
                <p className="mt-3 text-xs text-night-500">Sample plans for a demo account.</p>
              </section>
            )}
            {!isMe && !isFriend && <p className="rounded-2xl border border-white/10 p-5 text-sm text-night-400">Add {u.name.split(" ")[0]} as a friend to see their plans and favorite destinations.</p>}

            {isMe && <MyPlaces />}

            <section>
              <h2 className="display mb-4 text-2xl text-white">Recent activity</h2>
              <div className="space-y-4">{activity.map((i) => <ActivityCard key={i.id} item={i} />)}</div>
              {!activity.length && <p className="text-sm text-night-400">{isMe ? "Nothing yet. Save a place, check in or plan a night." : "No recent activity."}</p>}
            </section>
          </div>

          <aside className="space-y-6">
            <div className="glass rounded-3xl p-5">
              <div className="mb-4 flex items-center justify-between"><span className="text-sm font-medium text-white">Achievements · {badges.length}/{ACHIEVEMENTS.length}</span><Link to="/leaderboards" className="text-xs text-night-300 hover:text-white">Leaderboards →</Link></div>
              {badges.length ? <BadgeGrid earned={badges} compact /> : <p className="text-sm text-night-400">No badges yet.</p>}
              {isMe && <details className="mt-4"><summary className="cursor-pointer text-xs text-night-300 hover:text-white">Progress on all badges</summary><div className="mt-4"><BadgeGrid earned={badges} stats={mine} /></div></details>}
            </div>
            {isMe && <FriendsBox />}
            {isMe && <UpcomingBox />}
            {isMe && <ResetBox />}
          </aside>
        </div>
      </Container>
      {isMe && <EditProfile open={editing} onClose={() => setParams({}, { replace: true })} />}
    </Page>
  );
}

function MyPlaces() {
  const visited = useSocial((s) => s.visited);
  const interested = useSocial((s) => s.interested);
  const [tab, setTab] = useState<"visited" | "interested">("visited");
  const list = (tab === "visited" ? visited : interested).map((id) => placeById(id)).filter(Boolean);
  return (
    <section>
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="display text-2xl text-white">Places</h2>
        <div className="flex gap-1">
          <button onClick={() => setTab("visited")} className={cn("chip h-8 text-xs", tab === "visited" && "chip-on")}>Explored ({visited.length})</button>
          <button onClick={() => setTab("interested")} className={cn("chip h-8 text-xs", tab === "interested" && "chip-on")}>Interested ({interested.length})</button>
        </div>
      </div>
      {list.length ? <div className="space-y-2">{list.map((p) => <PlaceRow key={p!.id} place={p!} showCity />)}</div>
        : <p className="text-sm text-night-400">{tab === "visited" ? "Mark places “I've been here” or check in to build your map." : "Tap “Interested” on any place to keep a list your friends can see."} <Link to="/discover" className="text-volt-soft underline">Discover places</Link></p>}
    </section>
  );
}

function FriendsBox() {
  const friends = useSocial((s) => s.friends);
  const requests = useSocial((s) => s.requestsIn.length);
  return (
    <div className="glass rounded-3xl p-5">
      <div className="mb-4 flex items-center justify-between"><span className="text-sm font-medium text-white">Friends · {friends.length}</span><Link to="/friends" className="text-xs text-night-300 hover:text-white">Manage →</Link></div>
      {friends.length ? <AvatarStack ids={friends} size={36} max={8} /> : <p className="text-sm text-night-400">No friends yet.</p>}
      {requests > 0 && <Link to="/friends?tab=requests" className="mt-4 inline-flex items-center gap-2 text-xs text-neon-pink">{requests} pending request{requests === 1 ? "" : "s"} →</Link>}
    </div>
  );
}

function UpcomingBox() {
  const rsvps = useSocial((s) => s.rsvps);
  const plans = useSocial((s) => s.groupPlans);
  const going = Object.entries(rsvps).filter(([, r]) => r === "going").map(([id]) => events.get(id)).filter(Boolean);
  const active = plans.filter((p) => p.members.some((m) => m.userId === ME && m.status !== "declined"));
  return (
    <div className="glass rounded-3xl p-5">
      <div className="mb-4 text-sm font-medium text-white">Coming up</div>
      <ul className="space-y-2.5 text-sm">
        {going.map((e) => <li key={e!.id}><Link to={`/event/${e!.id}`} className="flex justify-between gap-2 text-night-200 hover:text-white"><span className="truncate">{e!.title}</span><span className="shrink-0 text-xs text-night-500">{shortDate(e!.date)}</span></Link></li>)}
        {active.map((p) => <li key={p.id}><Link to={`/planner/group/${p.id}`} className="flex justify-between gap-2 text-night-200 hover:text-white"><span className="truncate">👥 {p.name}</span><span className="shrink-0 text-xs text-night-500">{shortDate(p.date)}</span></Link></li>)}
      </ul>
      {!going.length && !active.length && <p className="text-sm text-night-400">No events or group plans yet. <Link to="/events" className="text-volt-soft underline">Browse events</Link></p>}
    </div>
  );
}

function ResetBox() {
  const reset = useSocial((s) => s.resetDemo);
  const { ask, toast } = useUI();
  return (
    <div className="rounded-3xl border border-white/[0.07] p-5">
      <div className="text-sm font-medium text-white">Demo data</div>
      <p className="mt-1 text-xs text-night-400">Your profile, friends, points and posts live in this browser only.</p>
      <button className="btn btn-sm btn-ghost mt-3" onClick={() => ask({ title: "Reset social demo data?", body: "Your profile, friends, groups, points, posts and group plans go back to the starting sample. Saved places and nights are kept.", confirmLabel: "Reset", onConfirm: () => { reset(); toast({ title: "Social demo reset", tone: "neutral" }); } })}>
        <RotateCcw className="h-4 w-4" /> Reset social data
      </button>
    </div>
  );
}

const HUES: [string, string][] = [["#a259ff", "#ff7a1a"], ["#3df5ff", "#5b8cff"], ["#ff3d8b", "#ffd166"], ["#c6ff3d", "#3ddc97"], ["#ff7a1a", "#ff3d8b"], ["#8ad1ff", "#c79bff"]];

function EditProfile({ open, onClose }: { open: boolean; onClose: () => void }) {
  const me = useSocial((s) => s.me);
  const update = useSocial((s) => s.updateProfile);
  const toast = useUI((u) => u.toast);
  const fileRef = useRef<HTMLInputElement>(null);
  const [draft, setDraft] = useState(me);
  const [lastOpen, setLastOpen] = useState(false);
  if (open !== lastOpen) { setLastOpen(open); if (open) setDraft(me); }
  const usernameOk = /^[a-z0-9._]{2,24}$/.test(draft.username);
  const valid = draft.name.trim().length > 0 && usernameOk;

  async function onFile(f?: File) {
    if (!f) return;
    if (!f.type.startsWith("image/")) return toast({ title: "Choose an image file", tone: "neutral" });
    try {
      const url = await resize(f, 256);
      setDraft((d) => ({ ...d, avatarUrl: url }));
    } catch { toast({ title: "Couldn't read that image", tone: "neutral" }); }
  }
  const fav = useMemo(() => draft.favoriteCities, [draft.favoriteCities]);

  return (
    <Sheet open={open} onClose={onClose} title="Edit profile" wide>
      <div className="flex items-center gap-5">
        <Avatar user={draft} size={84} />
        <div className="flex flex-wrap gap-2">
          <button className="btn btn-sm btn-ghost" onClick={() => fileRef.current?.click()}><Camera className="h-4 w-4" /> Upload photo</button>
          {draft.avatarUrl && <button className="btn btn-sm btn-ghost" onClick={() => setDraft({ ...draft, avatarUrl: undefined })}><Trash2 className="h-4 w-4" /> Remove</button>}
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => { onFile(e.target.files?.[0]); e.target.value = ""; }} aria-label="Upload profile photo" />
        </div>
      </div>
      {!draft.avatarUrl && (
        <div className="mt-4 flex gap-2" aria-label="Avatar colors">
          {HUES.map((h) => <button key={h.join()} aria-label="Avatar color" onClick={() => setDraft({ ...draft, avatarHue: h })} className={cn("h-8 w-8 rounded-full", draft.avatarHue.join() === h.join() && "ring-2 ring-white ring-offset-2 ring-offset-night-900")} style={{ background: `linear-gradient(135deg, ${h[0]}, ${h[1]})` }} />)}
        </div>
      )}
      <p className="mt-2 text-[11px] text-night-500">Photos are resized and stored in this browser only.</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <Field label="Name"><input value={draft.name} maxLength={40} onChange={(e) => setDraft({ ...draft, name: e.target.value })} className="input" /></Field>
        <Field label="Username" error={!usernameOk ? "2–24 characters: a–z, 0–9, dot or underscore" : undefined}>
          <div className="relative"><span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm text-night-400">@</span><input value={draft.username} maxLength={24} onChange={(e) => setDraft({ ...draft, username: e.target.value.toLowerCase().replace(/\s/g, "") })} className="input pl-8" /></div>
        </Field>
        <Field label="University"><input value={draft.university ?? ""} maxLength={60} placeholder="e.g. Penn State" onChange={(e) => setDraft({ ...draft, university: e.target.value || undefined })} className="input" /></Field>
        <Field label="Hometown"><input value={draft.hometown ?? ""} maxLength={60} placeholder="e.g. Austin, TX" onChange={(e) => setDraft({ ...draft, hometown: e.target.value || undefined })} className="input" /></Field>
      </div>
      <Field label={`Bio (${draft.bio.length}/160)`} className="mt-4"><textarea value={draft.bio} maxLength={160} rows={3} onChange={(e) => setDraft({ ...draft, bio: e.target.value })} className="input h-auto py-3" placeholder="What does a perfect night look like?" /></Field>
      <Field label="Favorite cities" className="mt-4">
        <div className="flex flex-wrap items-center gap-2">
          {fav.map((c) => <span key={c} className="chip h-8 text-xs">{cityById(c)?.name}<button aria-label={`Remove ${cityById(c)?.name}`} onClick={() => setDraft({ ...draft, favoriteCities: fav.filter((x) => x !== c) })}><X className="h-3 w-3" /></button></span>)}
          {fav.length < 6 && <CityPicker value={null} onChange={(id) => id && !fav.includes(id) && setDraft({ ...draft, favoriteCities: [...fav, id] })} size="sm" className="w-48" allLabel="Add a city" allowAll />}
        </div>
      </Field>
      <div className="mt-8 flex justify-end gap-3">
        <button className="btn btn-md btn-ghost" onClick={onClose}>Cancel</button>
        <button className="btn btn-md btn-volt" disabled={!valid} onClick={() => {
          const { id: _i, isDemo: _d, joinedAt: _j, ...patch } = draft; void _i; void _d; void _j;
          try { update({ ...patch, name: patch.name.trim() }); toast({ title: "Profile saved", tone: "volt" }); onClose(); }
          catch { toast({ title: "Couldn't save. Try a smaller photo.", tone: "neutral" }); }
        }}>Save profile</button>
      </div>
    </Sheet>
  );
}

function Field({ label, children, error, className }: { label: string; children: React.ReactNode; error?: string; className?: string }) {
  return (
    <label className={cn("block", className)}>
      <span className="eyebrow mb-2 block">{label}</span>
      {children}
      {error && <span className="mt-1 block text-[11px] text-neon-pink">{error}</span>}
    </label>
  );
}

/** Center-crop to a square and scale to max×max, returned as a JPEG data URL. */
function resize(file: File, max: number): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const side = Math.min(img.width, img.height);
      const c = document.createElement("canvas");
      c.width = c.height = max;
      c.getContext("2d")!.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, max, max);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL("image/jpeg", 0.85));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("bad image")); };
    img.src = url;
  });
}
