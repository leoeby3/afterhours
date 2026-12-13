import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Check, Lock, Plus, Users, Vote } from "lucide-react";
import type { GroupPlan, UserId } from "@/models";
import { ME, useSocial, userById } from "@/store/social";
import { useStore, useUI } from "@/store/useStore";
import { cityById } from "@/data/cities";
import { CityPicker } from "@/components/CityPicker";
import { CityVisual } from "@/components/CityArt";
import { Avatar, AvatarStack, DemoNote, Sheet } from "@/components/social";
import { Container, EmptyState, Page } from "@/components/ui";
import { cn, formatDate, formatTime, todayISO } from "@/lib/utils";

export default function GroupPlans() {
  const plans = useSocial((s) => s.groupPlans);
  const [params, setParams] = useSearchParams();
  const creating = params.get("new") === "1";
  const mine = plans.filter((p) => p.members.some((m) => m.userId === ME));

  return (
    <Page>
      <Container className="pt-28 lg:pt-36">
        <Link to="/planner" className="inline-flex items-center gap-2 text-sm text-night-300 hover:text-white"><ArrowLeft className="h-4 w-4" /> Night planner</Link>
        <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="eyebrow mb-3">Plan together</div>
            <h1 className="display text-5xl text-white sm:text-6xl">Group plans</h1>
            <p className="mt-3 max-w-xl text-night-300">Invite friends, pitch spots, vote, and lock in one itinerary everyone agreed on.</p>
          </div>
          <button className="btn btn-lg btn-ember" onClick={() => setParams({ new: "1" })}><Plus className="h-5 w-5" /> New group plan</button>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {mine.map((p, i) => <PlanCard key={p.id} plan={p} i={i} />)}
        </div>
        {!mine.length && (
          <EmptyState icon={<Users className="h-6 w-6" />} title="No group plans yet" body="Start one, invite your crew and let everyone vote on where to go.">
            <button className="btn btn-md btn-ember" onClick={() => setParams({ new: "1" })}>Start a group plan</button>
          </EmptyState>
        )}
        <DemoNote className="mt-10 max-w-2xl">Invites aren't actually delivered: friends are demo accounts. Inside a plan you can simulate their responses and votes to see the full flow.</DemoNote>
      </Container>
      <CreatePlan open={creating} onClose={() => setParams({}, { replace: true })} presetGroup={params.get("group")} />
    </Page>
  );
}

function PlanCard({ plan, i }: { plan: GroupPlan; i: number }) {
  const city = cityById(plan.cityId)!;
  const me = plan.members.find((m) => m.userId === ME)!;
  const going = plan.members.filter((m) => m.status === "host" || m.status === "joined");
  const votes = plan.candidates.reduce((a, c) => a + c.votes.length, 0);
  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
      <Link to={`/planner/group/${plan.id}`} className="glass group block overflow-hidden rounded-3xl transition hover:border-white/20">
        <div className="relative h-36">
          <CityVisual city={city} w={700} className="absolute inset-0" showLabel={false} />
          <div className="absolute inset-0 bg-gradient-to-t from-night-900 via-night-900/40 to-transparent" />
          <div className="absolute left-4 top-4 flex gap-2">
            {plan.locked ? <span className="inline-flex items-center gap-1 rounded-full bg-neon-lime px-2.5 py-1 text-[11px] font-semibold text-night-950"><Lock className="h-3 w-3" /> Locked in</span>
              : <span className="inline-flex items-center gap-1 rounded-full bg-black/50 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur"><Vote className="h-3 w-3" /> Voting open</span>}
            {me.status === "invited" && <span className="rounded-full bg-neon-pink px-2.5 py-1 text-[11px] font-semibold text-white">Invite</span>}
          </div>
        </div>
        <div className="p-5 pt-2">
          <h3 className="display text-2xl text-white group-hover:underline">{plan.name}</h3>
          <div className="mt-1 text-xs text-night-400">{city.name} · {formatDate(plan.date)} · {formatTime(plan.startTime)} · hosted by {plan.hostId === ME ? "you" : userById(plan.hostId)?.name.split(" ")[0]}</div>
          <div className="mt-4 flex items-center justify-between">
            <AvatarStack ids={going.map((m) => m.userId)} size={28} />
            <span className="text-xs text-night-400">{plan.candidates.length} spots · {votes} votes</span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

function CreatePlan({ open, onClose, presetGroup }: { open: boolean; onClose: () => void; presetGroup: string | null }) {
  const s = useSocial();
  const toast = useUI((u) => u.toast);
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [cityId, setCityId] = useState<string | null>(null);
  const [date, setDate] = useState(todayISO());
  const [time, setTime] = useState("19:30");
  const [invite, setInvite] = useState<UserId[]>([]);
  const [was, setWas] = useState(false);
  if (open !== was) {
    setWas(open);
    if (open) {
      const g = s.groups.find((x) => x.id === presetGroup);
      setName(g ? `${g.name} night` : ""); setCityId(s.me.favoriteCities[0] ?? useStore.getState().night.cityId ?? null); setDate(todayISO()); setTime("19:30"); setInvite(g?.memberIds ?? []);
    }
  }
  const toggle = (id: UserId) => setInvite(invite.includes(id) ? invite.filter((x) => x !== id) : [...invite, id]);
  const create = () => {
    if (!cityId) return;
    const p = s.createGroupPlan({ name, cityId, date, startTime: time, invite });
    toast({ title: "Group plan created", body: `${invite.length} invited`, tone: "ember" });
    onClose();
    navigate(`/planner/group/${p.id}`);
  };
  return (
    <Sheet open={open} onClose={onClose} title="New group plan" wide>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block sm:col-span-2"><span className="eyebrow mb-2 block">Name</span><input value={name} maxLength={50} onChange={(e) => setName(e.target.value)} placeholder="e.g. Friday after finals" className="input" /></label>
        <div className="sm:col-span-2"><span className="eyebrow mb-2 block">City</span><CityPicker value={cityId} onChange={setCityId} allLabel="Choose a city" /></div>
        <label className="block"><span className="eyebrow mb-2 block">Date</span><input type="date" value={date} min={todayISO()} onChange={(e) => setDate(e.target.value)} className="input" /></label>
        <label className="block"><span className="eyebrow mb-2 block">Start time</span><input type="time" value={time} onChange={(e) => setTime(e.target.value)} className="input" /></label>
      </div>
      <div className="mt-6 flex items-center justify-between"><span className="eyebrow">Invite friends ({invite.length})</span></div>
      {s.groups.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-2">
          {s.groups.map((g) => <button key={g.id} onClick={() => setInvite([...new Set([...invite, ...g.memberIds])])} className="chip h-8 text-xs">{g.emoji} Add {g.name}</button>)}
        </div>
      )}
      <div className="mt-3 grid max-h-60 gap-1 overflow-y-auto pr-1 sm:grid-cols-2">
        {s.friends.map((id) => {
          const on = invite.includes(id);
          return (
            <button key={id} aria-pressed={on} onClick={() => toggle(id)} className={cn("flex items-center gap-3 rounded-xl p-2 text-left transition", on ? "bg-volt/15" : "hover:bg-white/5")}>
              <Avatar user={userById(id)} size={32} />
              <span className="flex-1 truncate text-sm text-white">{userById(id)?.name}</span>
              <span className={cn("grid h-5 w-5 place-items-center rounded-md border", on ? "border-volt bg-volt" : "border-white/20")}>{on && <Check className="h-3.5 w-3.5 text-white" />}</span>
            </button>
          );
        })}
      </div>
      <div className="mt-6 flex items-center justify-end gap-3">
        {!cityId && <span className="mr-auto text-xs text-night-400">Choose a city to continue</span>}
        <button className="btn btn-md btn-ghost" onClick={onClose}>Cancel</button>
        <button className="btn btn-md btn-ember" disabled={!cityId} onClick={create}>Create plan</button>
      </div>
    </Sheet>
  );
}
