/**
 * SAMPLE EVENTS. Every event here is invented for the demo and is NOT a real,
 * confirmed listing. They are generated per city so each city has something on.
 */
import type { EventCategory, EventItem } from "@/models";
import type { CategoryId } from "@/types";
import { CITIES } from "@/data/cities";
import { placesInCity } from "@/data/places";
import { DEMO_USERS } from "./users";

const BANDS = ["Velvet Static", "Paper Moons", "Saltwater Saints", "Neon Prairie", "The Late Arrivals", "Honey & Smoke", "Static Bloom", "Northbound Trains", "Cassette Club", "The Low Tides", "Golden Hour Radio", "Marigold Riot"];

type Template = { cat: EventCategory; title: (c: Ctx) => string; desc: (c: Ctx) => string; venueCats: CategoryId[]; time: string; price: [number, number]; tags: string[]; collegeOnly?: boolean };
type Ctx = { city: string; uni?: string; mascot?: string; band: string; venue: string; hood: string };

const TEMPLATES: Template[] = [
  { cat: "concert", title: (c) => `${c.band} Live`, desc: (c) => `${c.band} bring their late-night set to ${c.venue}. Doors open an hour early, openers TBA.`, venueCats: ["music"], time: "21:00", price: [15, 45], tags: ["live music", "indie"] },
  { cat: "concert", title: (c) => `${c.band}: Album Release Night`, desc: (c) => `A one-night album release show at ${c.venue}, with a DJ set after.`, venueCats: ["music", "nightlife"], time: "20:30", price: [20, 35], tags: ["live music", "album release"] },
  { cat: "university", title: (c) => `${c.uni} Homecoming Block Party`, desc: (c) => `Alumni and students take over ${c.hood} with DJs, food trucks and ${c.mascot} spirit.`, venueCats: ["social", "nightlife"], time: "18:00", price: [0, 0], tags: ["homecoming", "students", "free"], collegeOnly: true },
  { cat: "university", title: (c) => `${c.uni} Club Fair After-Party`, desc: () => `Meet student orgs, then stay for music and free snacks. 18+ with student ID.`, venueCats: ["social", "entertainment", "nightlife"], time: "19:30", price: [0, 10], tags: ["students", "18+"], collegeOnly: true },
  { cat: "sports", title: (c) => `${c.mascot} Game Day Watch Party`, desc: (c) => `Every screen tuned to the ${c.mascot}. Drink specials, giveaways and a very loud room at ${c.venue}.`, venueCats: ["nightlife", "social"], time: "15:30", price: [0, 0], tags: ["game day", "watch party", "free"], collegeOnly: true },
  { cat: "sports", title: () => `Big Game Watch Party`, desc: (c) => `A packed watch party at ${c.venue}, with screens everywhere and specials all night.`, venueCats: ["nightlife", "social"], time: "19:00", price: [0, 0], tags: ["watch party", "free"] },
  { cat: "festival", title: (c) => `${c.city} Night Market`, desc: (c) => `Local makers, food stalls and live sets after dark in ${c.hood}.`, venueCats: ["social", "attraction"], time: "18:00", price: [0, 0], tags: ["market", "food", "free"] },
  { cat: "festival", title: (c) => `Lights on ${c.hood}`, desc: (c) => `A one-night light-art walk through ${c.hood}, with installations, food trucks and DJs.`, venueCats: ["social", "attraction"], time: "19:30", price: [0, 15], tags: ["art", "festival"] },
  { cat: "entertainment", title: () => `Late-Night Comedy Showcase`, desc: (c) => `Five comics, one host and a room at ${c.venue} that gets rowdy.`, venueCats: ["entertainment", "nightlife"], time: "21:30", price: [10, 25], tags: ["comedy", "stand-up"] },
  { cat: "entertainment", title: () => `Silent Disco`, desc: (c) => `Three DJ channels, one dance floor and wireless headphones at ${c.venue}.`, venueCats: ["nightlife", "social", "music"], time: "22:00", price: [12, 20], tags: ["dancing", "dj"] },
  { cat: "social", title: () => `Rooftop Sunset Social`, desc: (c) => `Meet new people over golden-hour drinks at ${c.venue}. Come solo, leave with a group.`, venueCats: ["nightlife", "social"], time: "18:30", price: [0, 15], tags: ["meetup", "sunset"] },
  { cat: "social", title: () => `Run Club & Late Brunch`, desc: (c) => `A social 5K that finishes at ${c.venue}. All paces welcome.`, venueCats: ["social", "dining"], time: "10:00", price: [0, 0], tags: ["run club", "free", "daytime"] },
];

function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return Math.abs(h);
}

function isoDay(offset: number) {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function buildSampleEvents(): EventItem[] {
  const out: EventItem[] = [];
  for (const city of CITIES) {
    const places = placesInCity(city.id);
    const pool = TEMPLATES.filter((t) => !t.collegeOnly || city.university);
    const h0 = hash(city.id);
    const count = city.kind === "major" ? 4 : 3;
    const used = new Set<number>();
    for (let i = 0; i < count; i++) {
      let ti = (h0 + i * 5) % pool.length;
      while (used.has(ti)) ti = (ti + 1) % pool.length;
      used.add(ti);
      const t = pool[ti];
      const h = hash(`${city.id}-${i}`);
      const venue = places.find((p) => t.venueCats.includes(p.category)) ?? places[0];
      const ctx: Ctx = { city: city.name, uni: city.university?.short, mascot: city.university?.mascot ?? city.name, band: BANDS[h % BANDS.length], venue: venue?.name ?? city.name, hood: venue?.neighborhood ?? city.name };
      const [lo, hi] = t.price;
      const price = hi === 0 ? 0 : lo + ((h >> 3) % (hi - lo + 1));
      const fans = DEMO_USERS.filter((u) => u.favoriteCities.includes(city.id));
      out.push({
        id: `ev-${city.id}-${i}`,
        cityId: city.id,
        title: t.title(ctx),
        category: t.cat,
        date: isoDay((h >> 5) % 28),
        time: t.time,
        venue: ctx.venue,
        placeId: venue?.id,
        price: Math.round(price / 5) * 5,
        description: t.desc(ctx),
        tags: t.tags,
        source: "sample",
        goingIds: fans.filter((_, j) => (h >> j) & 1).map((u) => u.id),
        interestedIds: fans.filter((_, j) => !((h >> j) & 1)).map((u) => u.id),
      });
    }
  }
  return out.sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time));
}
