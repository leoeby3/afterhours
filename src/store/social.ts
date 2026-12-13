/**
 * Social layer state: your profile, friends, location-sharing settings, feed,
 * points and group plans. Persisted to localStorage on this device only.
 *
 * There is no backend. Nothing here is sent to anyone: friends are demo
 * accounts, and their "responses" are either seeded sample data or explicitly
 * labeled simulations triggered by you. To move to a real service, replace the
 * actions below with API calls; the models in src/models.ts stay the same.
 */
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type {
  ActivityItem, ActivityType, FriendGroup, FriendRequest, GroupMember, GroupPlan, PointsEntry, Rsvp, SharedSpot, SharingSettings, UserId, UserProfile, UserStats,
} from "@/models";
import type { Night, VibeId } from "@/types";
import { DEMO_STATS, DEMO_BADGES, DEMO_USERS, INITIAL_FRIENDS, INITIAL_REQUESTS_IN, demoUserById } from "@/data/demo/users";
import { buildSeedFeed, buildSeedGroupPlan } from "@/data/demo/activity";
import { placeById } from "@/data/places";
import { cityById } from "@/data/cities";
import { events } from "@/services/events";
import { POINTS, achievementById, earnedIds, isLateNow, statsFromLedger } from "@/lib/achievements";
import { uid } from "@/lib/utils";
import { useUI } from "./useStore";

export const ME: UserId = "me";

const defaultMe = (): UserProfile => ({
  id: ME,
  username: "you",
  name: "You",
  bio: "",
  university: undefined,
  hometown: undefined,
  favoriteCities: [],
  avatarHue: ["#a259ff", "#ff7a1a"],
  joinedAt: Date.now(),
  isDemo: false,
});

export const DEFAULT_SHARING: SharingSettings = { enabled: false, audience: "all", selectedIds: [], paused: false, sharePlans: false };

interface SocialState {
  me: UserProfile;
  friends: UserId[];
  requestsIn: FriendRequest[];
  requestsOut: FriendRequest[];
  groups: FriendGroup[];
  sharing: SharingSettings;
  mySpot: SharedSpot | null;
  interested: string[];
  visited: string[];
  rsvps: Record<string, Rsvp>;
  feed: ActivityItem[];
  ledger: PointsEntry[];
  badges: string[];
  groupPlans: GroupPlan[];

  updateProfile: (patch: Partial<Omit<UserProfile, "id" | "isDemo" | "joinedAt">>) => void;

  sendRequest: (id: UserId) => void;
  cancelRequest: (id: UserId) => void;
  simulateAccept: (id: UserId) => void;
  acceptRequest: (id: UserId) => void;
  declineRequest: (id: UserId) => void;
  removeFriend: (id: UserId) => void;

  createGroup: (name: string, emoji: string, memberIds: UserId[]) => FriendGroup;
  updateGroup: (id: string, patch: Partial<Pick<FriendGroup, "name" | "emoji" | "memberIds">>) => void;
  deleteGroup: (id: string) => void;

  setSharing: (patch: Partial<SharingSettings>) => void;
  togglePause: () => void;
  setSpot: (spot: SharedSpot | null) => void;

  toggleInterested: (placeId: string) => boolean;
  markVisited: (placeId: string) => boolean;
  checkIn: (placeId: string, text: string) => void;
  rsvp: (eventId: string, r: Rsvp | null) => void;
  logPlan: (night: Night) => void;
  logDiscover: (placeId: string, on: boolean) => void;

  toggleLike: (itemId: string) => void;
  addComment: (itemId: string, text: string) => void;
  deleteComment: (itemId: string, commentId: string) => void;
  deletePost: (itemId: string) => void;

  createGroupPlan: (p: { name: string; cityId: string; date: string; startTime: string; invite: UserId[] }) => GroupPlan;
  respondGroupPlan: (id: string, status: "joined" | "declined") => void;
  inviteToGroupPlan: (id: string, userIds: UserId[]) => void;
  setPreference: (id: string, patch: { vibe?: VibeId; budget?: 1 | 2 | 3 | 4 }) => void;
  suggest: (id: string, placeId: string) => void;
  removeCandidate: (id: string, placeId: string) => void;
  toggleVote: (id: string, placeId: string) => void;
  simulateResponses: (id: string) => void;
  lockGroupPlan: (id: string, finalIds: string[]) => void;
  unlockGroupPlan: (id: string) => void;
  deleteGroupPlan: (id: string) => void;

  resetDemo: () => void;
}

const seed = () => ({
  me: defaultMe(),
  friends: [...INITIAL_FRIENDS],
  requestsIn: INITIAL_REQUESTS_IN.map((userId, i) => ({ userId, at: Date.now() - (i + 1) * 5 * 3600000 })),
  requestsOut: [] as FriendRequest[],
  groups: [
    { id: "grp-roadtrip", name: "Road trip crew", emoji: "🚗", memberIds: ["u_jordan", "u_tyler", "u_noah"], createdAt: Date.now() - 30 * 86400000 },
    { id: "grp-jazz", name: "Jazz club", emoji: "🎷", memberIds: ["u_maya", "u_priya", "u_sofia"], createdAt: Date.now() - 12 * 86400000 },
  ] as FriendGroup[],
  sharing: { ...DEFAULT_SHARING },
  mySpot: null as SharedSpot | null,
  interested: [] as string[],
  visited: [] as string[],
  rsvps: {} as Record<string, Rsvp>,
  feed: buildSeedFeed(),
  ledger: [] as PointsEntry[],
  badges: [] as string[],
  groupPlans: [buildSeedGroupPlan()],
});

/** deterministic pseudo-random for simulated demo responses */
function rand(seedStr: string) {
  let h = 2166136261;
  for (let i = 0; i < seedStr.length; i++) h = Math.imul(h ^ seedStr.charCodeAt(i), 16777619);
  return (Math.abs(h) % 1000) / 1000;
}

export const useSocial = create<SocialState>()(
  persist(
    (set, get) => {
      const post = (type: ActivityType, fields: Partial<ActivityItem>) => {
        const item: ActivityItem = { id: uid(), userId: ME, type, at: Date.now(), likes: [], comments: [], ...fields };
        set({ feed: [item, ...get().feed] });
        return item;
      };

      /** add points, then check for newly earned achievements */
      const award = (entries: Omit<PointsEntry, "id" | "at">[]) => {
        if (!entries.length) return;
        const at = Date.now();
        const late = isLateNow();
        const ledger = [...entries.map((e) => ({ ...e, id: uid(), at, late: e.late ?? late })), ...get().ledger];
        set({ ledger });
        const pts = entries.reduce((a, e) => a + e.points, 0);
        useUI.getState().toast({ title: `+${pts} points`, body: entries.map((e) => labelFor(e.kind)).join(" · "), tone: "volt", action: { label: "Leaderboard", to: "/leaderboards" } });
        checkBadges();
      };

      const checkBadges = () => {
        const s = statsFromLedger(get().ledger, get().friends.length);
        const have = new Set(get().badges);
        const fresh = earnedIds(s).filter((id) => !have.has(id));
        if (!fresh.length) return;
        set({ badges: [...get().badges, ...fresh] });
        fresh.forEach((id) => {
          post("achievement", { achievementId: id });
          const a = achievementById(id)!;
          setTimeout(() => useUI.getState().toast({ title: `${a.emoji} Achievement unlocked`, body: a.name, tone: "ember", action: { label: "View", to: "/profile" } }), 600);
        });
      };

      const visitEntries = (placeId: string): Omit<PointsEntry, "id" | "at">[] => {
        const place = placeById(placeId);
        if (!place || get().visited.includes(placeId)) return [];
        const newCity = !get().visited.some((v) => placeById(v)?.cityId === place.cityId);
        set({ visited: [placeId, ...get().visited] });
        const out: Omit<PointsEntry, "id" | "at">[] = [{ kind: "explore", points: POINTS.explore, refId: placeId, cityId: place.cityId }];
        if (newCity) {
          out.push({ kind: "city", points: POINTS.city, refId: place.cityId, cityId: place.cityId });
          post("city", { cityId: place.cityId });
        }
        return out;
      };

      const patchPlan = (id: string, fn: (p: GroupPlan) => GroupPlan) =>
        set({ groupPlans: get().groupPlans.map((p) => (p.id === id ? fn(p) : p)) });

      return {
        ...seed(),

        updateProfile: (patch) => set({ me: { ...get().me, ...patch } }),

        sendRequest: (id) => {
          if (get().friends.includes(id) || get().requestsOut.some((r) => r.userId === id)) return;
          if (get().requestsIn.some((r) => r.userId === id)) return get().acceptRequest(id);
          set({ requestsOut: [{ userId: id, at: Date.now() }, ...get().requestsOut] });
        },
        cancelRequest: (id) => set({ requestsOut: get().requestsOut.filter((r) => r.userId !== id) }),
        simulateAccept: (id) => {
          set({ requestsOut: get().requestsOut.filter((r) => r.userId !== id), friends: [...get().friends, id] });
          checkBadges();
        },
        acceptRequest: (id) => {
          set({ requestsIn: get().requestsIn.filter((r) => r.userId !== id), friends: get().friends.includes(id) ? get().friends : [...get().friends, id] });
          checkBadges();
        },
        declineRequest: (id) => set({ requestsIn: get().requestsIn.filter((r) => r.userId !== id) }),
        removeFriend: (id) => set({
          friends: get().friends.filter((f) => f !== id),
          groups: get().groups.map((g) => ({ ...g, memberIds: g.memberIds.filter((m) => m !== id) })),
          sharing: { ...get().sharing, selectedIds: get().sharing.selectedIds.filter((m) => m !== id) },
        }),

        createGroup: (name, emoji, memberIds) => {
          const g: FriendGroup = { id: uid(), name: name.trim() || "New group", emoji, memberIds, createdAt: Date.now() };
          set({ groups: [g, ...get().groups] });
          return g;
        },
        updateGroup: (id, patch) => set({ groups: get().groups.map((g) => (g.id === id ? { ...g, ...patch } : g)) }),
        deleteGroup: (id) => set({ groups: get().groups.filter((g) => g.id !== id) }),

        setSharing: (patch) => set({ sharing: { ...get().sharing, ...patch } }),
        togglePause: () => set({ sharing: { ...get().sharing, paused: !get().sharing.paused } }),
        setSpot: (spot) => set({ mySpot: spot }),

        toggleInterested: (placeId) => {
          const on = !get().interested.includes(placeId);
          set({ interested: on ? [placeId, ...get().interested] : get().interested.filter((x) => x !== placeId) });
          return on;
        },
        markVisited: (placeId) => {
          if (get().visited.includes(placeId)) {
            set({ visited: get().visited.filter((x) => x !== placeId) });
            return false;
          }
          const entries = visitEntries(placeId);
          post("visit", { placeId, cityId: placeById(placeId)?.cityId });
          award(entries);
          return true;
        },
        checkIn: (placeId, text) => {
          const entries = visitEntries(placeId);
          post("checkin", { placeId, cityId: placeById(placeId)?.cityId, text: text.trim() || undefined });
          if (entries.length) award(entries);
          else useUI.getState().toast({ title: "Checked in", body: placeById(placeId)?.name, tone: "ember", action: { label: "Feed", to: "/feed" } });
        },
        rsvp: (eventId, r) => {
          const rsvps = { ...get().rsvps };
          const prev = rsvps[eventId];
          if (r) rsvps[eventId] = r; else delete rsvps[eventId];
          set({ rsvps });
          const ev = events.get(eventId);
          if (r === "going" && prev !== "going" && !get().ledger.some((e) => e.kind === "event" && e.refId === eventId)) {
            post("event", { eventId, cityId: ev?.cityId });
            const [h] = (ev?.time ?? "20:00").split(":").map(Number);
            award([{ kind: "event", points: POINTS.event, refId: eventId, cityId: ev?.cityId, late: h >= 22 || h < 4 }]);
          }
        },
        logPlan: (night) => {
          if (get().ledger.some((e) => e.kind === "plan" && e.refId === night.id)) return;
          const first = night.stops[0]?.placeId;
          post("plan", { placeId: first, cityId: night.cityId ?? undefined, text: `${night.name} · ${night.stops.length} stop${night.stops.length === 1 ? "" : "s"}` });
          award([{ kind: "plan", points: POINTS.plan, refId: night.id, cityId: night.cityId ?? undefined }]);
        },
        logDiscover: (placeId, on) => {
          if (!on || get().ledger.some((e) => e.kind === "discover" && e.refId === placeId)) return;
          const place = placeById(placeId);
          post("discover", { placeId, cityId: place?.cityId });
          award([{ kind: "discover", points: POINTS.discover, refId: placeId, cityId: place?.cityId }]);
        },

        toggleLike: (itemId) => set({
          feed: get().feed.map((i) => (i.id !== itemId ? i : { ...i, likes: i.likes.includes(ME) ? i.likes.filter((l) => l !== ME) : [...i.likes, ME] })),
        }),
        addComment: (itemId, text) => {
          const t = text.trim();
          if (!t) return;
          set({ feed: get().feed.map((i) => (i.id !== itemId ? i : { ...i, comments: [...i.comments, { id: uid(), userId: ME, text: t.slice(0, 280), at: Date.now() }] })) });
        },
        deleteComment: (itemId, commentId) => set({
          feed: get().feed.map((i) => (i.id !== itemId ? i : { ...i, comments: i.comments.filter((c) => c.id !== commentId) })),
        }),
        deletePost: (itemId) => set({ feed: get().feed.filter((i) => i.id !== itemId || i.userId !== ME) }),

        createGroupPlan: ({ name, cityId, date, startTime, invite }) => {
          const plan: GroupPlan = {
            id: uid(), name: name.trim() || `Night in ${cityById(cityId)?.name}`, cityId, date, startTime, hostId: ME,
            members: [{ userId: ME, status: "host" }, ...invite.map((userId) => ({ userId, status: "invited" as const }))],
            candidates: [], locked: false, finalIds: [], createdAt: Date.now(),
          };
          set({ groupPlans: [plan, ...get().groupPlans] });
          post("plan", { cityId, text: `Started a group plan: ${plan.name}` });
          award([{ kind: "plan", points: POINTS.plan, refId: plan.id, cityId }]);
          return plan;
        },
        respondGroupPlan: (id, status) => patchPlan(id, (p) => ({ ...p, members: p.members.map((m) => (m.userId === ME ? { ...m, status } : m)) })),
        inviteToGroupPlan: (id, userIds) => patchPlan(id, (p) => ({
          ...p,
          members: [...p.members, ...userIds.filter((u) => !p.members.some((m) => m.userId === u)).map((userId) => ({ userId, status: "invited" as const }))],
        })),
        setPreference: (id, patch) => patchPlan(id, (p) => ({ ...p, members: p.members.map((m) => (m.userId === ME ? { ...m, ...patch } : m)) })),
        suggest: (id, placeId) => patchPlan(id, (p) =>
          p.candidates.some((c) => c.placeId === placeId) ? p : { ...p, candidates: [...p.candidates, { placeId, suggestedBy: ME, votes: [ME] }] }),
        removeCandidate: (id, placeId) => patchPlan(id, (p) => ({ ...p, candidates: p.candidates.filter((c) => c.placeId !== placeId) })),
        toggleVote: (id, placeId) => patchPlan(id, (p) => ({
          ...p,
          candidates: p.candidates.map((c) => (c.placeId !== placeId ? c : { ...c, votes: c.votes.includes(ME) ? c.votes.filter((v) => v !== ME) : [...c.votes, ME] })),
        })),
        simulateResponses: (id) => patchPlan(id, (p) => {
          const vibes: VibeId[] = ["big-night", "friends", "low-key", "date", "culture"];
          const members: GroupMember[] = p.members.map((m) => {
            if (m.userId === ME || !demoUserById(m.userId)) return m;
            if (m.status === "invited") {
              const r = rand(p.id + m.userId);
              if (r < 0.15) return { ...m, status: "declined" };
              return { ...m, status: "joined", vibe: vibes[Math.floor(r * 10) % vibes.length], budget: (1 + (Math.floor(r * 100) % 3)) as 1 | 2 | 3 };
            }
            return m;
          });
          const voters = members.filter((m) => m.userId !== ME && m.status !== "declined" && m.status !== "invited").map((m) => m.userId);
          const candidates = p.candidates.map((c) => ({
            ...c,
            votes: [...new Set([...c.votes, ...voters.filter((v) => rand(p.id + v + c.placeId) > 0.45)])],
          }));
          return { ...p, members, candidates };
        }),
        lockGroupPlan: (id, finalIds) => patchPlan(id, (p) => ({ ...p, locked: true, finalIds })),
        unlockGroupPlan: (id) => patchPlan(id, (p) => ({ ...p, locked: false })),
        deleteGroupPlan: (id) => set({ groupPlans: get().groupPlans.filter((p) => p.id !== id) }),

        resetDemo: () => set(seed()),
      };
    },
    {
      name: "afterhours:social:v1",
      storage: createJSONStorage(() => localStorage),
      version: 1,
      partialize: (s) => ({
        me: s.me, friends: s.friends, requestsIn: s.requestsIn, requestsOut: s.requestsOut, groups: s.groups,
        sharing: s.sharing, mySpot: s.mySpot, interested: s.interested, visited: s.visited, rsvps: s.rsvps,
        feed: s.feed, ledger: s.ledger, badges: s.badges, groupPlans: s.groupPlans,
      }),
    },
  ),
);

function labelFor(kind: PointsEntry["kind"]) {
  return { explore: "New place explored", city: "New city", event: "Event RSVP", plan: "Plan created", discover: "Destination saved" }[kind];
}

/* ── selectors / repository helpers ── */

export function userById(id: UserId): UserProfile | undefined {
  return id === ME ? useSocial.getState().me : demoUserById(id);
}

export function useMyStats(): UserStats {
  const ledger = useSocial((s) => s.ledger);
  const friends = useSocial((s) => s.friends.length);
  return statsFromLedger(ledger, friends);
}

export const statsFor = (id: UserId, mine: UserStats): UserStats => (id === ME ? mine : DEMO_STATS[id]);

export const badgesFor = (id: UserId, mine: string[]): string[] => (id === ME ? mine : DEMO_BADGES[id] ?? []);

/** Who is allowed to see my shared location, given my settings. */
export function myVisibleTo(s: Pick<SocialState, "sharing" | "friends">): UserId[] {
  const { enabled, paused, audience, selectedIds } = s.sharing;
  if (!enabled || paused || audience === "nobody") return [];
  if (audience === "all") return s.friends;
  return selectedIds.filter((id) => s.friends.includes(id));
}

export const allUsers = () => DEMO_USERS;
