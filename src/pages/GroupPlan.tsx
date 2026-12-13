import { useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, Check, Crown, Lock, LockOpen, Plus, Search, Sparkles, Trash2, UserPlus, Users, Wallet, X } from "lucide-react";
import type { GroupPlan as Plan, UserId } from "@/models";
import type { Night, Place, VibeId } from "@/types";
import { ME, useSocial, userById } from "@/store/social";
import { useStore, useUI } from "@/store/useStore";
import { placeById, placesInCity } from "@/data/places";
import { cityById } from "@/data/cities";
import { VIBES } from "@/data/categories";
import { placeImages } from "@/lib/images";
import { cn, eveningMinutes, formatDate, formatTime, fromMinutes, money, roundTo15, uid } from "@/lib/utils";
import { Avatar, AvatarStack, DemoNote, Sheet } from "@/components/social";
import { Container, DemoBadge, EmptyState, Page, PriceTag, SmartImage, placeColor } from "@/components/ui";

const SLOT_ORDER = { early: 0, prime: 1, late: 2 } as const;
/** Within a slot: sights and hangouts first, then food, then shows, then bars. */
const CAT_ORDER: Record<Place["category"], number> = { attraction: 0, social: 1, experience: 1, dining: 2, entertainment: 3, music: 4, nightlife: 5 };

/** Top-voted spots, ordered into an evening and given times. */
export function buildItinerary(plan: Plan, ids?: string[]) {
  const chosen = (ids ?? [...plan.candidates].filter((c) => c.votes.length > 0).sort((a, b) => b.votes.length - a.votes.length).slice(0, 5).map((c) => c.placeId))
    .map((id) => placeById(id)).filter(Boolean) as Place[];
  const ordered = ids ? chosen : chosen.sort((a, b) => SLOT_ORDER[a.slot] - SLOT_ORDER[b.slot] || CAT_ORDER[a.category] - CAT_ORDER[b.category]);
  let t = eveningMinutes(plan.startTime);
  return ordered.map((p) => {
    const at = fromMinutes(t);
    t = roundTo15(t + Math.min(p.duration, 105) + 15);
    return { place: p, time: at };
  });
}

export default function GroupPlan() {
  const { planId } = useParams();
  const s = useSocial();
  const plan = s.groupPlans.find((p) => p.id === planId);
  const { ask, toast } = useUI();
  const navigate = useNavigate();
  const [inviteOpen, setInviteOpen] = useState(false);
  const [suggestOpen, setSuggestOpen] = useState(false);

  if (!plan) return <Page><Container className="pt-36"><EmptyState icon={<Users className="h-6 w-6" />} title="Plan not found" body="It may have been deleted."><Link to="/planner/groups" className="btn btn-md btn-ghost">Group plans</Link></EmptyState></Container></Page>;

  const city = cityById(plan.cityId)!;
  const me = plan.members.find((m) => m.userId === ME);
  const isHost = plan.hostId === ME;
  const attending = plan.members.filter((m) => m.status === "host" || m.status === "joined");
  const canVote = !!me && (me.status === "host" || me.status === "joined") && !plan.locked;
  const ranked = [...plan.candidates].sort((a, b) => b.votes.length - a.votes.length);
  const itinerary = buildItinerary(plan, plan.locked ? plan.finalIds : undefined);
  const perPerson = itinerary.reduce((a, x) => a + x.place.spend, 0);
  const hasPending = plan.members.some((m) => m.status === "invited" && m.userId !== ME);

  const vibeCounts = attending.reduce<Record<string, number>>((acc, m) => { if (m.vibe) acc[m.vibe] = (acc[m.vibe] ?? 0) + 1; return acc; }, {});
  const topVibe = Object.entries(vibeCounts).sort((a, b) => b[1] - a[1])[0];
  const budgets = attending.map((m) => m.budget).filter(Boolean) as number[];
  const avgBudget = budgets.length ? Math.round(budgets.reduce((a, b) => a + b, 0) / budgets.length) : null;

  function sendToPlanner() {
    const night: Night = {
      id: uid(), name: plan!.name, cityId: plan!.cityId, date: plan!.date, partySize: Math.max(1, attending.length),
      stops: itinerary.map((x) => ({ uid: uid(), placeId: x.place.id, time: x.time, note: "Group pick" })), createdAt: Date.now(), updatedAt: Date.now(),
    };
    const go = () => { useStore.getState().loadNight(night); toast({ title: "Loaded into your Night Planner", body: plan!.name, tone: "ember" }); navigate("/planner"); };
    if (useStore.getState().night.stops.length) ask({ title: "Replace your current night?", body: "Your Night Planner already has stops. Loading this itinerary will replace them. Save the current night first if you want to keep it.", confirmLabel: "Replace", onConfirm: go });
    else go();
  }

  return (
    <Page>
      <Container className="pt-28 lg:pt-36">
        <Link to="/planner/groups" className="inline-flex items-center gap-2 text-sm text-night-300 hover:text-white"><ArrowLeft className="h-4 w-4" /> Group plans</Link>
        <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="eyebrow mb-3 flex items-center gap-2">{plan.locked ? <span className="text-neon-lime">Locked in</span> : "Voting open"} · {city.name}{plan.id.startsWith("gp-seed") && <DemoBadge label="Sample plan" />}</div>
            <h1 className="display text-4xl text-white sm:text-6xl">{plan.name}</h1>
            <p className="mt-2 text-night-300">{formatDate(plan.date)} · starts {formatTime(plan.startTime)} · hosted by {isHost ? "you" : userById(plan.hostId)?.name}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {isHost && <button className="btn btn-md btn-ghost" onClick={() => setInviteOpen(true)}><UserPlus className="h-4 w-4" /> Invite</button>}
            {isHost && <button aria-label="Delete plan" className="btn btn-md btn-ghost" onClick={() => ask({ title: "Delete this group plan?", body: "Votes and suggestions are removed for everyone in the demo.", confirmLabel: "Delete", onConfirm: () => { s.deleteGroupPlan(plan.id); navigate("/planner/groups"); } })}><Trash2 className="h-4 w-4" /></button>}
          </div>
        </div>

        {me?.status === "invited" && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-neon-pink/30 bg-neon-pink/[0.07] p-5">
            <div className="flex items-center gap-3"><Avatar user={userById(plan.hostId)} size={40} /><div><div className="font-medium text-white">{userById(plan.hostId)?.name} invited you</div><div className="text-xs text-night-300">Join to vote and share your preferences.</div></div></div>
            <div className="flex gap-2">
              <button className="btn btn-md btn-volt" onClick={() => { s.respondGroupPlan(plan.id, "joined"); toast({ title: "You're in", body: plan.name, tone: "volt" }); }}><Check className="h-4 w-4" /> Join</button>
              <button className="btn btn-md btn-ghost" onClick={() => s.respondGroupPlan(plan.id, "declined")}>Can't make it</button>
            </div>
          </motion.div>
        )}
        {me?.status === "declined" && (
          <div className="mt-6 flex items-center justify-between gap-4 rounded-3xl border border-white/10 p-5 text-sm text-night-300">You declined this plan.<button className="btn btn-sm btn-ghost" onClick={() => s.respondGroupPlan(plan.id, "joined")}>Join after all</button></div>
        )}

        <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_380px]">
          <div className="space-y-10">
            {/* voting */}
            <section>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <h2 className="display text-3xl text-white">Vote on spots</h2>
                {!plan.locked && canVote && <button className="btn btn-sm btn-primary" onClick={() => setSuggestOpen(true)}><Plus className="h-4 w-4" /> Suggest a spot</button>}
              </div>
              {!ranked.length && <div className="rounded-3xl border border-dashed border-white/15 p-8 text-center text-sm text-night-400">No suggestions yet. {canVote ? "Pitch the first spot." : "Join to suggest spots."}</div>}
              <ul className="space-y-3">
                <AnimatePresence initial={false}>
                  {ranked.map((c, i) => {
                    const p = placeById(c.placeId);
                    if (!p) return null;
                    const pct = attending.length ? Math.round((c.votes.length / attending.length) * 100) : 0;
                    const voted = c.votes.includes(ME);
                    const leading = i === 0 && c.votes.length > 0;
                    return (
                      <motion.li layout key={c.placeId} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.97 }} transition={{ type: "spring", stiffness: 400, damping: 34 }}
                        className={cn("glass relative overflow-hidden rounded-3xl p-3 pr-4", leading && "border-ember/40")}>
                        <motion.div className="absolute inset-y-0 left-0 bg-gradient-to-r from-volt/20 to-ember/10" initial={false} animate={{ width: `${pct}%` }} transition={{ type: "spring", stiffness: 120, damping: 22 }} />
                        <div className="relative flex items-center gap-4">
                          <Link to={`/place/${p.id}`}><SmartImage srcs={placeImages(p, 240)} alt={p.name} color={placeColor(p)} className="h-16 w-16 shrink-0 rounded-2xl" /></Link>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              {leading && <Crown className="h-4 w-4 shrink-0 text-[#ffd166]" />}
                              <Link to={`/place/${p.id}`} className="truncate font-medium text-white hover:underline">{p.name}</Link>
                            </div>
                            <div className="mt-0.5 flex items-center gap-2 text-xs text-night-400"><span className="truncate">{p.kind}</span><PriceTag price={p.price} /><span>· by {c.suggestedBy === ME ? "you" : userById(c.suggestedBy)?.name.split(" ")[0]}</span></div>
                            <div className="mt-2 flex items-center gap-2">{c.votes.length > 0 && <AvatarStack ids={c.votes} size={20} max={5} />}<span className="text-xs tabular-nums text-night-300">{c.votes.length} vote{c.votes.length === 1 ? "" : "s"} · {pct}%</span></div>
                          </div>
                          <div className="flex shrink-0 flex-col items-end gap-2">
                            <button disabled={!canVote} aria-pressed={voted} onClick={() => s.toggleVote(plan.id, c.placeId)} className={cn("btn btn-sm", voted ? "btn-ember" : "btn-ghost")}>
                              {voted ? <><Check className="h-4 w-4" /> Voted</> : "Vote"}
                            </button>
                            {c.suggestedBy === ME && !plan.locked && <button onClick={() => s.removeCandidate(plan.id, c.placeId)} className="text-[11px] text-night-500 hover:text-neon-pink">Remove</button>}
                          </div>
                        </div>
                      </motion.li>
                    );
                  })}
                </AnimatePresence>
              </ul>
              {!plan.locked && hasPending && (
                <button onClick={() => { s.simulateResponses(plan.id); toast({ title: "Simulated responses", body: "Demo friends replied and voted", tone: "neutral" }); }} className="mt-4 inline-flex items-center gap-2 rounded-full border border-dashed border-white/20 px-4 py-2 text-xs text-night-300 hover:border-white/40 hover:text-white">
                  <Sparkles className="h-3.5 w-3.5" /> Simulate friend responses (demo)
                </button>
              )}
              {!plan.locked && !hasPending && plan.candidates.length > 0 && (
                <button onClick={() => { s.simulateResponses(plan.id); toast({ title: "Simulated votes", body: "Demo friends voted on new spots", tone: "neutral" }); }} className="mt-4 inline-flex items-center gap-2 rounded-full border border-dashed border-white/20 px-4 py-2 text-xs text-night-300 hover:border-white/40 hover:text-white">
                  <Sparkles className="h-3.5 w-3.5" /> Simulate friends voting on new spots (demo)
                </button>
              )}
            </section>

            {/* itinerary */}
            <section>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <h2 className="display text-3xl text-white">{plan.locked ? "Final itinerary" : "Itinerary preview"}</h2>
                {!plan.locked && <span className="text-xs text-night-400">Top-voted spots, ordered into an evening</span>}
              </div>
              {itinerary.length ? (
                <ol className="relative space-y-3 border-l border-white/10 pl-6">
                  {itinerary.map(({ place, time }, i) => (
                    <li key={place.id} className="relative">
                      <span className="absolute -left-[33px] top-3 grid h-5 w-5 place-items-center rounded-full text-[10px] font-bold text-night-950" style={{ background: placeColor(place) }}>{i + 1}</span>
                      <Link to={`/place/${place.id}`} className="flex items-center justify-between gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-3 hover:border-white/20">
                        <div className="min-w-0"><div className="font-mono text-xs text-ember">{formatTime(time)}</div><div className="truncate font-medium text-white">{place.name}</div><div className="truncate text-xs text-night-400">{place.kind} · {place.neighborhood}</div></div>
                        <div className="shrink-0 text-right text-xs text-night-300">~{money(place.spend, city.currency)}<div className="text-night-500">per person</div></div>
                      </Link>
                    </li>
                  ))}
                </ol>
              ) : <p className="text-sm text-night-400">Vote on spots to build the itinerary.</p>}
              <div className="mt-5 flex flex-wrap gap-2">
                {plan.locked ? (
                  <>
                    <button className="btn btn-md btn-ember" onClick={sendToPlanner}>Open in my Night Planner</button>
                    {isHost && <button className="btn btn-md btn-ghost" onClick={() => s.unlockGroupPlan(plan.id)}><LockOpen className="h-4 w-4" /> Reopen voting</button>}
                  </>
                ) : isHost ? (
                  <button disabled={!itinerary.length} className="btn btn-md btn-volt" onClick={() => { s.lockGroupPlan(plan.id, itinerary.map((x) => x.place.id)); toast({ title: "Itinerary locked in", body: `${itinerary.length} stops`, tone: "volt" }); }}><Lock className="h-4 w-4" /> Lock in itinerary</button>
                ) : (
                  <>
                    <span className="self-center text-xs text-night-400">Only the host can lock in the plan.</span>
                    <button disabled={!itinerary.length} onClick={() => { s.lockGroupPlan(plan.id, itinerary.map((x) => x.place.id)); toast({ title: "Simulated: host locked it in", tone: "neutral" }); }} className="rounded-full border border-dashed border-white/20 px-4 py-2 text-xs text-night-300 hover:border-white/40 hover:text-white disabled:opacity-40">Simulate host locking it in (demo)</button>
                  </>
                )}
              </div>
            </section>
          </div>

          <aside className="space-y-5 lg:sticky lg:top-28 lg:self-start">
            <div className="glass rounded-3xl p-5">
              <div className="mb-3 flex items-center gap-2 text-sm font-medium text-white"><Wallet className="h-4 w-4 text-ember" /> Estimated spend</div>
              <div className="flex items-end justify-between">
                <div><div className="display text-4xl text-white">{money(perPerson * attending.length, city.currency)}</div><div className="text-xs text-night-400">for {attending.length} going</div></div>
                <div className="text-right"><div className="display text-2xl text-night-200">{money(perPerson, city.currency)}</div><div className="text-xs text-night-400">per person</div></div>
              </div>
              <p className="mt-3 text-[11px] text-night-500">Rough estimate from typical spend at each stop.</p>
            </div>

            <div className="glass rounded-3xl p-5">
              <div className="mb-3 flex items-center justify-between"><span className="text-sm font-medium text-white">Who's in · {attending.length}/{plan.members.length}</span>{isHost && <button onClick={() => setInviteOpen(true)} className="text-xs text-volt-soft hover:text-white">+ Invite</button>}</div>
              {(topVibe || avgBudget) && (
                <div className="mb-4 rounded-2xl bg-white/[0.04] p-3 text-xs text-night-300">
                  Group leans {topVibe ? <b className="text-white">{VIBES.find((v) => v.id === topVibe[0])?.emoji} {VIBES.find((v) => v.id === topVibe[0])?.label}</b> : "—"}
                  {avgBudget && <> · budget around <b className="text-white">{"$".repeat(avgBudget)}</b></>}
                </div>
              )}
              <ul className="space-y-2">
                {plan.members.map((m) => {
                  const u = userById(m.userId);
                  const vibe = VIBES.find((v) => v.id === m.vibe);
                  return (
                    <li key={m.userId} className="flex items-center gap-3">
                      <Avatar user={u} size={34} />
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm text-white">{m.userId === ME ? "You" : u?.name}{m.status === "host" && <span className="ml-1.5 text-[10px] uppercase tracking-wider text-ember">host</span>}</div>
                        <div className="truncate text-[11px] text-night-400">{vibe ? `${vibe.emoji} ${vibe.label}` : "No preference yet"}{m.budget ? ` · ${"$".repeat(m.budget)}` : ""}</div>
                      </div>
                      <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-medium", m.status === "joined" || m.status === "host" ? "bg-neon-lime/15 text-neon-lime" : m.status === "declined" ? "bg-white/5 text-night-500" : "bg-white/10 text-night-200")}>
                        {m.status === "host" ? "going" : m.status === "joined" ? "going" : m.status}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>

            {me && (me.status === "joined" || me.status === "host") && (
              <div className="glass rounded-3xl p-5">
                <div className="mb-3 text-sm font-medium text-white">Your preferences</div>
                <div className="flex flex-wrap gap-1.5">
                  {VIBES.map((v) => <button key={v.id} aria-pressed={me.vibe === v.id} onClick={() => s.setPreference(plan.id, { vibe: v.id as VibeId })} className={cn("chip h-8 text-xs", me.vibe === v.id && "chip-on")}>{v.emoji} {v.label}</button>)}
                </div>
                <div className="mt-3 flex gap-1.5">
                  {([1, 2, 3, 4] as const).map((b) => <button key={b} aria-pressed={me.budget === b} onClick={() => s.setPreference(plan.id, { budget: b })} className={cn("chip h-8 flex-1 justify-center text-xs", me.budget === b && "chip-on")}>{"$".repeat(b)}</button>)}
                </div>
              </div>
            )}
            <DemoNote>Other members are demo accounts. Their replies and votes are sample data or simulations you trigger; nothing is sent to anyone.</DemoNote>
          </aside>
        </div>
      </Container>

      <SuggestSheet open={suggestOpen} onClose={() => setSuggestOpen(false)} plan={plan} />
      <InviteSheet open={inviteOpen} onClose={() => setInviteOpen(false)} plan={plan} />
    </Page>
  );
}

function SuggestSheet({ open, onClose, plan }: { open: boolean; onClose: () => void; plan: Plan }) {
  const suggest = useSocial((s) => s.suggest);
  const toast = useUI((u) => u.toast);
  const [q, setQ] = useState("");
  const taken = new Set(plan.candidates.map((c) => c.placeId));
  const list = useMemo(() => placesInCity(plan.cityId).filter((p) => !taken.has(p.id) && p.name.toLowerCase().includes(q.toLowerCase())), [plan.cityId, q, plan.candidates]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <Sheet open={open} onClose={onClose} title={`Suggest a spot in ${cityById(plan.cityId)?.name}`}>
      <div className="relative">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-night-400" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search places" aria-label="Search places to suggest" className="input pl-11" />
      </div>
      <ul className="mt-3 space-y-1.5">
        {list.map((p) => (
          <li key={p.id}>
            <button onClick={() => { suggest(plan.id, p.id); toast({ title: "Suggested", body: `${p.name} · your vote is in`, tone: "ember" }); onClose(); setQ(""); }} className="flex w-full items-center gap-3 rounded-2xl p-2 text-left hover:bg-white/5">
              <SmartImage srcs={placeImages(p, 160)} alt="" color={placeColor(p)} className="h-12 w-12 shrink-0 rounded-xl" />
              <div className="min-w-0 flex-1"><div className="truncate text-sm text-white">{p.name}</div><div className="truncate text-xs text-night-400">{p.kind} · {p.neighborhood}</div></div>
              <Plus className="h-4 w-4 text-night-400" />
            </button>
          </li>
        ))}
        {!list.length && <li className="p-4 text-center text-sm text-night-400">{q ? "No matches." : "Every spot here has been suggested."}</li>}
      </ul>
    </Sheet>
  );
}

function InviteSheet({ open, onClose, plan }: { open: boolean; onClose: () => void; plan: Plan }) {
  const friends = useSocial((s) => s.friends);
  const groups = useSocial((s) => s.groups);
  const invite = useSocial((s) => s.inviteToGroupPlan);
  const toast = useUI((u) => u.toast);
  const [sel, setSel] = useState<UserId[]>([]);
  const inPlan = new Set(plan.members.map((m) => m.userId));
  const avail = friends.filter((f) => !inPlan.has(f));
  return (
    <Sheet open={open} onClose={() => { setSel([]); onClose(); }} title="Invite friends">
      {groups.length > 0 && <div className="mb-3 flex flex-wrap gap-2">{groups.map((g) => <button key={g.id} className="chip h-8 text-xs" onClick={() => setSel([...new Set([...sel, ...g.memberIds.filter((m) => !inPlan.has(m))])])}>{g.emoji} {g.name}</button>)}</div>}
      <div className="max-h-72 space-y-1 overflow-y-auto">
        {avail.map((id) => {
          const on = sel.includes(id);
          return (
            <button key={id} aria-pressed={on} onClick={() => setSel(on ? sel.filter((x) => x !== id) : [...sel, id])} className={cn("flex w-full items-center gap-3 rounded-xl p-2 text-left", on ? "bg-volt/15" : "hover:bg-white/5")}>
              <Avatar user={userById(id)} size={32} /><span className="flex-1 text-sm text-white">{userById(id)?.name}</span>
              {on ? <Check className="h-4 w-4 text-volt-soft" /> : <X className="h-4 w-4 rotate-45 text-night-500" />}
            </button>
          );
        })}
        {!avail.length && <p className="p-4 text-center text-sm text-night-400">All your friends are already in this plan.</p>}
      </div>
      <div className="mt-5 flex justify-end gap-3">
        <button className="btn btn-md btn-ghost" onClick={() => { setSel([]); onClose(); }}>Cancel</button>
        <button className="btn btn-md btn-volt" disabled={!sel.length} onClick={() => { invite(plan.id, sel); toast({ title: `Invited ${sel.length}`, body: "Invites stay pending (demo accounts)", tone: "volt" }); setSel([]); onClose(); }}>Invite {sel.length || ""}</button>
      </div>
    </Sheet>
  );
}
