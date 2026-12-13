import type { CategoryId, Place, Price, Stop, VibeId } from "@/types";
import { placesInCity } from "@/data/places";
import { cityById } from "@/data/cities";
import { eveningMinutes, fromMinutes, pick, roundTo15, uid } from "./utils";

export interface GenOptions {
  cityId: string;
  vibe: VibeId | null;
  budget: Price; // max price level
  stops: 3 | 4 | 5;
}

type SlotSpec = { label: string; cats: CategoryId[] };

const SHAPES: Record<3 | 4 | 5, SlotSpec[]> = {
  3: [
    { label: "Dinner", cats: ["dining"] },
    { label: "The main event", cats: ["music", "entertainment", "experience"] },
    { label: "Nightcap", cats: ["nightlife", "music"] },
  ],
  4: [
    { label: "Golden hour", cats: ["attraction", "experience", "nightlife"] },
    { label: "Dinner", cats: ["dining"] },
    { label: "The main event", cats: ["music", "entertainment", "experience"] },
    { label: "Late", cats: ["nightlife", "music"] },
  ],
  5: [
    { label: "Golden hour", cats: ["attraction", "experience"] },
    { label: "Dinner", cats: ["dining"] },
    { label: "Warm-up", cats: ["entertainment", "nightlife"] },
    { label: "The main event", cats: ["music", "experience", "entertainment"] },
    { label: "Last call", cats: ["nightlife", "music", "dining"] },
  ],
};

const START: Record<3 | 4 | 5, string> = { 3: "19:30", 4: "18:45", 5: "18:00" };

function weightedPick(cands: Place[], vibe: VibeId | null): Place {
  const weights = cands.map((p) => (vibe && p.vibes.includes(vibe) ? 4 : 1) * (p.featured ? 1.4 : 1) * p.rating);
  const total = weights.reduce((a, b) => a + b, 0);
  let r = Math.random() * total;
  for (let i = 0; i < cands.length; i++) {
    r -= weights[i];
    if (r <= 0) return cands[i];
  }
  return cands[cands.length - 1];
}

export interface GeneratedStop { label: string; place: Place }

export function slotLabels(n: 3 | 4 | 5) {
  return SHAPES[n].map((s) => s.label);
}

/** Candidates for a slot, loosening budget, then category, until something fits. */
function candidates(opts: GenOptions, slot: SlotSpec, used: Set<string>, position: number, total: number) {
  const all = placesInCity(opts.cityId).filter((p) => !used.has(p.id));
  // Later stops should be places that stay open late; the opening stop shouldn't be a 4 AM club.
  const fitsTime = (p: Place) => (position >= total - 2 && position > 0 ? p.slot !== "early" : position === 0 ? p.slot !== "late" : true);
  const inCat = (p: Place) => slot.cats.includes(p.category);
  const inBudget = (p: Place) => p.price <= opts.budget;
  const tiers = [
    all.filter((p) => inCat(p) && inBudget(p) && fitsTime(p)),
    all.filter((p) => inCat(p) && fitsTime(p)),
    all.filter((p) => fitsTime(p) && p.category !== "attraction"),
    all.filter(inCat),
  ];
  for (const t of tiers) if (t.length) return t;
  return all;
}

export function generateNight(opts: GenOptions, keep: (Place | null)[] = []): GeneratedStop[] {
  const shape = SHAPES[opts.stops];
  const used = new Set(keep.filter(Boolean).map((p) => p!.id));
  return shape.map((slot, i) => {
    const kept = keep[i];
    if (kept) return { label: slot.label, place: kept };
    const place = weightedPick(candidates(opts, slot, used, i, shape.length), opts.vibe);
    used.add(place.id);
    return { label: slot.label, place };
  });
}

/** Random places to flash on the slot reels while spinning. */
export function reelPool(cityId: string) {
  return placesInCity(cityId);
}

export function scheduleStops(n: 3 | 4 | 5, places: Place[]): Stop[] {
  let cursor = eveningMinutes(START[n]);
  return places.map((p) => {
    const stop: Stop = { uid: uid(), placeId: p.id, time: fromMinutes(roundTo15(cursor)), note: "" };
    // cap time per stop (except the last) so a long club night doesn't push later stops past closing
    cursor = roundTo15(cursor) + Math.min(p.duration, 105) + 15;
    return stop;
  });
}

const A = ["Velvet", "Midnight", "Neon", "Golden", "Electric", "Smoke", "Moonlit", "After", "Low", "Silver", "Wild", "Slow"];
const B = ["Circuit", "Detour", "Hour", "Run", "Drift", "Signal", "Rendezvous", "Getaway", "Session", "Odyssey", "Hours", "Loop"];

export function nightName(cityId: string) {
  const city = cityById(cityId);
  return `The ${pick(A)} ${pick(B)}${Math.random() > 0.6 && city ? `, ${city.short}` : ""}`;
}
