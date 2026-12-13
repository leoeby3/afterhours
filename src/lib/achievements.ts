/**
 * Points and achievements. Pure functions over a points ledger, so the same
 * rules can run on a server later.
 */
import type { Achievement, PointsEntry, UserStats } from "@/models";

export const POINTS = {
  explore: 10, // marking a new place as visited
  city: 50, // first place visited in a new city
  event: 25, // RSVP "going" to an event
  plan: 15, // saving a night or creating a group plan
  discover: 5, // saving a place to your collection
} as const;

export const POINT_RULES: { kind: keyof typeof POINTS; label: string; detail: string }[] = [
  { kind: "city", label: "Visit a new city", detail: "Your first visited spot in a city" },
  { kind: "event", label: "Go to an event", detail: "RSVP “Going” to an event" },
  { kind: "plan", label: "Create a plan", detail: "Save a night or start a group plan" },
  { kind: "explore", label: "Explore a new place", detail: "Mark a place “I’ve been here” or check in" },
  { kind: "discover", label: "Discover a destination", detail: "Save a place to your collection" },
];

const clamp = (n: number) => Math.max(0, Math.min(1, n));

export const ACHIEVEMENTS: Achievement[] = [
  { id: "first-night", name: "First Night Out", emoji: "🌙", color: "#a259ff", description: "Create your first plan.", goal: "1 plan", progress: (s) => clamp(s.plansCreated / 1) },
  { id: "city-explorer", name: "City Explorer", emoji: "🧭", color: "#3df5ff", description: "Explore 15 different places.", goal: "15 places", progress: (s) => clamp(s.placesExplored / 15) },
  { id: "night-owl", name: "Night Owl", emoji: "🦉", color: "#c79bff", description: "Log 5 late-night outings (10pm–4am).", goal: "5 late nights", progress: (s) => clamp(s.lateNights / 5) },
  { id: "weekend-warrior", name: "Weekend Warrior", emoji: "⚡", color: "#ff7a1a", description: "Go to 3 events.", goal: "3 events", progress: (s) => clamp(s.eventsAttended / 3) },
  { id: "road-tripper", name: "Road Tripper", emoji: "🚗", color: "#ffd166", description: "Visit spots in 3 different cities.", goal: "3 cities", progress: (s) => clamp(s.citiesVisited / 3) },
  { id: "local-legend", name: "Local Legend", emoji: "👑", color: "#ff3d8b", description: "Earn 150 points in a single city.", goal: "150 pts in one city", progress: (s) => clamp(Math.max(0, ...Object.values(s.cityPoints)) / 150) },
  { id: "tastemaker", name: "Tastemaker", emoji: "✨", color: "#c6ff3d", description: "Save 10 destinations.", goal: "10 saves", progress: (s) => clamp(s.discoveries / 10) },
  { id: "planner", name: "Master Planner", emoji: "🗺️", color: "#5b8cff", description: "Create 3 plans.", goal: "3 plans", progress: (s) => clamp(s.plansCreated / 3) },
  { id: "social-butterfly", name: "Social Butterfly", emoji: "🦋", color: "#3ddc97", description: "Have 15 friends.", goal: "15 friends", progress: (s) => clamp(s.friends / 15) },
];
export const achievementById = (id: string) => ACHIEVEMENTS.find((a) => a.id === id);

const WEEK = 7 * 86400000;

export function statsFromLedger(ledger: PointsEntry[], friends: number, now = Date.now()): UserStats {
  const cityPoints: Record<string, number> = {};
  let weekPoints = 0;
  let totalPoints = 0;
  const count = { explore: 0, city: 0, event: 0, plan: 0, discover: 0 };
  let late = 0;
  for (const e of ledger) {
    totalPoints += e.points;
    if (now - e.at < WEEK) weekPoints += e.points;
    if (e.cityId) cityPoints[e.cityId] = (cityPoints[e.cityId] ?? 0) + e.points;
    count[e.kind]++;
    if (e.late && (e.kind === "explore" || e.kind === "event")) late++;
  }
  return {
    weekPoints, totalPoints, cityPoints, friends,
    placesExplored: count.explore,
    citiesVisited: count.city,
    eventsAttended: count.event,
    plansCreated: count.plan,
    discoveries: count.discover,
    lateNights: late,
  };
}

export const earnedIds = (s: UserStats) => ACHIEVEMENTS.filter((a) => a.progress(s) >= 1).map((a) => a.id);

export function isLateNow(d = new Date()) {
  const h = d.getHours();
  return h >= 22 || h < 4;
}
