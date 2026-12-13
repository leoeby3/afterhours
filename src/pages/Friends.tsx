import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { Check, Pencil, Plus, Search, Trash2, UserPlus, Users } from "lucide-react";
import type { FriendGroup, UserId } from "@/models";
import { allUsers, useSocial, userById } from "@/store/social";
import { useUI } from "@/store/useStore";
import { cityById } from "@/data/cities";
import { Avatar, AvatarStack, DemoNote, FriendButton, ProfilePreview, Sheet, UserRow, friendStatusLine } from "@/components/social";
import { Container, EmptyState, Page } from "@/components/ui";
import { cn, timeAgo } from "@/lib/utils";

type Tab = "friends" | "requests" | "find" | "groups";

export default function Friends() {
  const s = useSocial();
  const [params, setParams] = useSearchParams();
  const tab = (params.get("tab") as Tab) || "friends";
  const setTab = (t: Tab) => setParams(t === "friends" ? {} : { tab: t }, { replace: true });
  const [preview, setPreview] = useState<UserId | null>(null);

  const tabs: { id: Tab; label: string; count?: number }[] = [
    { id: "friends", label: "Friends", count: s.friends.length },
    { id: "requests", label: "Requests", count: s.requestsIn.length },
    { id: "find", label: "Find people" },
    { id: "groups", label: "Groups", count: s.groups.length },
  ];

  return (
    <Page>
      <Container className="pt-28 lg:pt-36">
        <div className="eyebrow mb-3">Your people</div>
        <h1 className="display text-5xl text-white sm:text-6xl">Friends</h1>
        <p className="mt-3 max-w-xl text-night-300">Add friends, see where they're headed and organize them into groups for planning nights out.</p>

        <div className="no-scrollbar mt-8 flex gap-2 overflow-x-auto border-b border-white/[0.06] pb-px" role="tablist">
          {tabs.map((t) => (
            <button key={t.id} role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)} className={cn("relative shrink-0 px-4 pb-3 pt-1 text-sm transition", tab === t.id ? "text-white" : "text-night-400 hover:text-white")}>
              {t.label}
              {!!t.count && <span className={cn("ml-2 rounded-full px-1.5 py-px text-[10px] font-semibold", t.id === "requests" ? "bg-neon-pink text-white" : "bg-white/10 text-night-200")}>{t.count}</span>}
              {tab === t.id && <motion.span layoutId="friends-tab" className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-gradient-to-r from-volt to-ember" />}
            </button>
          ))}
        </div>

        <div className="mt-8">
          {tab === "friends" && <FriendsTab onPick={setPreview} goFind={() => setTab("find")} />}
          {tab === "requests" && <RequestsTab onPick={setPreview} />}
          {tab === "find" && <FindTab onPick={setPreview} />}
          {tab === "groups" && <GroupsTab />}
        </div>
        <DemoNote className="mt-10 max-w-2xl">Everyone listed here is a demo account. Requests you send stay pending because demo accounts can't respond; you can simulate an accept to try the full flow.</DemoNote>
      </Container>
      <ProfilePreview userId={preview} onClose={() => setPreview(null)} />
    </Page>
  );
}

function FriendsTab({ onPick, goFind }: { onPick: (id: UserId) => void; goFind: () => void }) {
  const friends = useSocial((s) => s.friends);
  const [q, setQ] = useState("");
  const list = friends.map((id) => userById(id)!).filter((u) => u && `${u.name} ${u.username} ${u.university ?? ""}`.toLowerCase().includes(q.toLowerCase()));
  if (!friends.length) return <EmptyState icon={<Users className="h-6 w-6" />} title="No friends yet" body="Find people from your school or city and send a request."><button className="btn btn-md btn-volt" onClick={goFind}><UserPlus className="h-4 w-4" /> Find people</button></EmptyState>;
  return (
    <div>
      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-night-400" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search your friends" aria-label="Search your friends" className="input pl-11" />
      </div>
      <div className="mt-5 grid gap-3 md:grid-cols-2">
        {list.map((u) => {
          const st = friendStatusLine(u.id);
          return (
            <div key={u.id} className="glass rounded-2xl p-2">
              <UserRow user={u} onClick={() => onPick(u.id)} sub={<span className={st.kind === "live" ? "text-neon-lime" : st.kind === "plan" ? "text-ember" : ""}>{st.kind === "live" ? "● " : ""}{st.text}</span>} right={<Link to={`/u/${u.id}`} className="btn btn-sm btn-ghost shrink-0">Profile</Link>} />
            </div>
          );
        })}
        {!list.length && <p className="text-sm text-night-400">No friends match “{q}”.</p>}
      </div>
    </div>
  );
}

function RequestsTab({ onPick }: { onPick: (id: UserId) => void }) {
  const { requestsIn, requestsOut } = useSocial();
  return (
    <div className="grid gap-10 lg:grid-cols-2">
      <section>
        <h2 className="mb-3 text-sm font-medium text-night-200">Received ({requestsIn.length})</h2>
        {requestsIn.length ? (
          <div className="space-y-2">
            {requestsIn.map((r) => {
              const u = userById(r.userId)!;
              return <div key={r.userId} className="glass rounded-2xl p-2"><UserRow user={u} onClick={() => onPick(u.id)} sub={<>@{u.username} · {timeAgo(r.at)}</>} right={<FriendButton userId={u.id} />} /></div>;
            })}
          </div>
        ) : <p className="rounded-2xl border border-white/10 p-6 text-sm text-night-400">No pending requests.</p>}
      </section>
      <section>
        <h2 className="mb-3 text-sm font-medium text-night-200">Sent ({requestsOut.length})</h2>
        {requestsOut.length ? (
          <div className="space-y-2">
            {requestsOut.map((r) => {
              const u = userById(r.userId)!;
              return <div key={r.userId} className="glass rounded-2xl p-2"><UserRow user={u} onClick={() => onPick(u.id)} sub={<>Pending · sent {timeAgo(r.at)}</>} right={<FriendButton userId={u.id} />} /></div>;
            })}
          </div>
        ) : <p className="rounded-2xl border border-white/10 p-6 text-sm text-night-400">You haven't sent any requests.</p>}
      </section>
    </div>
  );
}

function FindTab({ onPick }: { onPick: (id: UserId) => void }) {
  const friends = useSocial((s) => s.friends);
  const [q, setQ] = useState("");
  const results = useMemo(() => {
    const t = q.trim().toLowerCase();
    return allUsers().filter((u) => !t || [u.name, u.username, u.university, u.hometown, ...u.favoriteCities.map((c) => cityById(c)?.name)].join(" ").toLowerCase().includes(t));
  }, [q]);
  const suggested = results.filter((u) => !friends.includes(u.id));
  const already = results.filter((u) => friends.includes(u.id));
  return (
    <div>
      <div className="relative max-w-xl">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-night-400" />
        <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name, @username, school or city" aria-label="Search people" className="input h-12 pl-11" />
      </div>
      <div className="mt-6 grid gap-3 md:grid-cols-2">
        {[...suggested, ...already].map((u) => (
          <div key={u.id} className="glass rounded-2xl p-2">
            <UserRow user={u} onClick={() => onPick(u.id)} right={<FriendButton userId={u.id} />} />
          </div>
        ))}
      </div>
      {!results.length && <p className="mt-6 text-sm text-night-400">Nobody matches “{q}”.</p>}
    </div>
  );
}

const EMOJIS = ["🎉", "🍸", "🎷", "🚗", "🏈", "🌮", "🎓", "🌙", "🔥", "🎤"];

function GroupsTab() {
  const s = useSocial();
  const { ask, toast } = useUI();
  const [editing, setEditing] = useState<FriendGroup | "new" | null>(null);
  return (
    <div>
      <div className="flex items-center justify-between gap-4">
        <p className="max-w-lg text-sm text-night-400">Private groups only you can see. Use them to invite a crew to a group plan or compare on the leaderboard.</p>
        <button className="btn btn-md btn-volt shrink-0" onClick={() => setEditing("new")}><Plus className="h-4 w-4" /> New group</button>
      </div>
      <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {s.groups.map((g) => (
          <div key={g.id} className="glass rounded-3xl p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white/[0.06] text-2xl">{g.emoji}</span>
                <div><div className="font-medium text-white">{g.name}</div><div className="text-xs text-night-400">{g.memberIds.length} member{g.memberIds.length === 1 ? "" : "s"} · private</div></div>
              </div>
              <div className="flex gap-1">
                <button aria-label={`Edit ${g.name}`} onClick={() => setEditing(g)} className="grid h-8 w-8 place-items-center rounded-full text-night-400 hover:bg-white/10 hover:text-white"><Pencil className="h-4 w-4" /></button>
                <button aria-label={`Delete ${g.name}`} onClick={() => ask({ title: `Delete “${g.name}”?`, body: "The group is removed. Your friendships aren't affected.", confirmLabel: "Delete group", onConfirm: () => { s.deleteGroup(g.id); toast({ title: "Group deleted", tone: "neutral" }); } })} className="grid h-8 w-8 place-items-center rounded-full text-night-400 hover:bg-white/10 hover:text-neon-pink"><Trash2 className="h-4 w-4" /></button>
              </div>
            </div>
            <div className="mt-4 flex items-center justify-between">
              {g.memberIds.length ? <AvatarStack ids={g.memberIds} size={30} max={6} /> : <span className="text-xs text-night-500">No members yet</span>}
              <div className="flex gap-2">
                <Link to={`/leaderboards?scope=group&group=${g.id}`} className="text-xs text-night-300 hover:text-white">Ranks</Link>
                <Link to={`/planner/groups?new=1&group=${g.id}`} className="text-xs text-volt-soft hover:text-white">Plan a night →</Link>
              </div>
            </div>
          </div>
        ))}
        {!s.groups.length && <p className="text-sm text-night-400">No groups yet.</p>}
      </div>
      <GroupEditor group={editing} onClose={() => setEditing(null)} />
    </div>
  );
}

function GroupEditor({ group, onClose }: { group: FriendGroup | "new" | null; onClose: () => void }) {
  const s = useSocial();
  const toast = useUI((u) => u.toast);
  const isNew = group === "new";
  const g = group && group !== "new" ? group : null;
  const [name, setName] = useState("");
  const [emoji, setEmoji] = useState(EMOJIS[0]);
  const [members, setMembers] = useState<UserId[]>([]);
  const [key, setKey] = useState<string | null>(null);
  const k = group ? (isNew ? "new" : g!.id) : null;
  if (k !== key) {
    setKey(k);
    setName(g?.name ?? "");
    setEmoji(g?.emoji ?? EMOJIS[0]);
    setMembers(g?.memberIds ?? []);
  }
  const save = () => {
    if (!name.trim()) return;
    if (isNew) { s.createGroup(name, emoji, members); toast({ title: "Group created", body: name, tone: "volt" }); }
    else if (g) { s.updateGroup(g.id, { name: name.trim(), emoji, memberIds: members }); toast({ title: "Group updated", body: name, tone: "volt" }); }
    onClose();
  };
  return (
    <Sheet open={!!group} onClose={onClose} title={isNew ? "New friend group" : "Edit group"}>
      <label className="eyebrow mb-2 block" htmlFor="group-name">Name</label>
      <input id="group-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={40} placeholder="e.g. Saturday crew" className="input" />
      <div className="eyebrow mb-2 mt-5">Icon</div>
      <div className="flex flex-wrap gap-2">
        {EMOJIS.map((e) => <button key={e} aria-pressed={emoji === e} onClick={() => setEmoji(e)} className={cn("grid h-10 w-10 place-items-center rounded-xl text-xl transition", emoji === e ? "bg-white/15 ring-2 ring-volt" : "bg-white/[0.04] hover:bg-white/10")}>{e}</button>)}
      </div>
      <div className="eyebrow mb-2 mt-5">Members ({members.length})</div>
      <div className="max-h-64 space-y-1 overflow-y-auto pr-1">
        {s.friends.map((id) => {
          const on = members.includes(id);
          const u = userById(id)!;
          return (
            <button key={id} aria-pressed={on} onClick={() => setMembers(on ? members.filter((m) => m !== id) : [...members, id])} className={cn("flex w-full items-center gap-3 rounded-xl p-2 text-left transition", on ? "bg-volt/15" : "hover:bg-white/5")}>
              <Avatar user={u} size={34} />
              <span className="flex-1 text-sm text-white">{u.name}</span>
              <span className={cn("grid h-5 w-5 place-items-center rounded-md border", on ? "border-volt bg-volt text-white" : "border-white/20")}>{on && <Check className="h-3.5 w-3.5" />}</span>
            </button>
          );
        })}
        {!s.friends.length && <p className="text-sm text-night-400">Add friends first to put them in a group.</p>}
      </div>
      <div className="mt-6 flex justify-end gap-3">
        <button className="btn btn-md btn-ghost" onClick={onClose}>Cancel</button>
        <button className="btn btn-md btn-volt" disabled={!name.trim()} onClick={save}>{isNew ? "Create group" : "Save"}</button>
      </div>
    </Sheet>
  );
}

