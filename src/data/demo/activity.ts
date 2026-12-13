/**
 * SAMPLE activity feed. Invented posts from demo accounts so the feed has
 * something to show on first launch. Labeled as sample data in the UI.
 */
import type { ActivityItem, GroupPlan } from "@/models";
import { placeIdByName as P } from "./users";

const H = 3600000;
const now = () => Date.now();

type Seed = Omit<ActivityItem, "id" | "at" | "likes" | "comments"> & { hoursAgo: number; likes?: string[]; comments?: [string, string, number][] };

const SEEDS: Seed[] = [
  { userId: "u_maya", type: "checkin", placeId: P("state-college", "Calder Alley Sound"), cityId: "state-college", text: "Trio tonight is unreal. Front tables still open.", hoursAgo: 0.3, likes: ["u_priya", "u_dev", "u_ava"], comments: [["u_priya", "Saving this for homecoming weekend", 0.2]] },
  { userId: "u_jordan", type: "plan", placeId: P("austin", "Red River Room"), cityId: "austin", text: "Saturday: brisket, Red River, then wherever the night goes. Who's in?", hoursAgo: 2, likes: ["u_tyler", "u_marcus", "u_noah", "u_zoe"], comments: [["u_tyler", "In. I'll drive down Friday", 1.6], ["u_noah", "Only if we hit a rooftop first", 1.2]] },
  { userId: "u_priya", type: "achievement", achievementId: "road-tripper", hoursAgo: 4, likes: ["u_maya", "u_emma"] },
  { userId: "u_tyler", type: "event", eventId: "ev-tuscaloosa-0", cityId: "tuscaloosa", text: "Going! Who's grabbing a table?", hoursAgo: 6, likes: ["u_jordan"] },
  { userId: "u_zoe", type: "city", cityId: "boulder", text: "First weekend back in Boulder. Pearl Street at golden hour hits different.", hoursAgo: 9, likes: ["u_emma", "u_noah", "u_sofia"] },
  { userId: "u_sofia", type: "discover", placeId: P("boston", "North End Nonna"), cityId: "boston", text: "Bookmarking for date night.", hoursAgo: 12, likes: ["u_liam"] },
  { userId: "u_dev", type: "visit", placeId: P("athens-ga", "Porchlight Club"), cityId: "athens-ga", text: "Wednesday-night show, maybe 40 people in the room. Perfect.", hoursAgo: 20, likes: ["u_ava", "u_maya", "u_marcus"], comments: [["u_maya", "Jealous. Send the setlist", 18]] },
  { userId: "u_marcus", type: "checkin", placeId: P("tampa", "Séptima Salsa Club"), cityId: "tampa", text: "Salsa lesson at 9, social dancing after. Beginners welcome.", hoursAgo: 26, likes: ["u_jordan", "u_sofia"] },
  { userId: "u_emma", type: "plan", placeId: P("madison", "Isthmus Supper Club"), cityId: "madison", text: "Friday fish fry crawl. Planning three stops, accepting votes.", hoursAgo: 30, likes: ["u_liam", "u_priya"] },
  { userId: "u_ava", type: "achievement", achievementId: "planner", hoursAgo: 34, likes: ["u_dev"] },
  { userId: "u_noah", type: "discover", placeId: P("las-vegas", "Fremont Street Experience"), cityId: "las-vegas", text: "Adding to the spring trip list.", hoursAgo: 40, likes: ["u_tyler", "u_zoe"] },
  { userId: "u_liam", type: "event", eventId: "ev-south-bend-1", cityId: "south-bend", text: "Who's coming? Tables fill early.", hoursAgo: 46, likes: ["u_emma"] },
  { userId: "u_jordan", type: "achievement", achievementId: "local-legend", text: "Austin, I'm yours.", hoursAgo: 52, likes: ["u_tyler", "u_noah", "u_marcus", "u_maya", "u_zoe"], comments: [["u_marcus", "Earned it 👑", 50]] },
  { userId: "u_priya", type: "visit", placeId: P("chicago", "Green Line Blues"), cityId: "chicago", text: "Blues set until close. Get the smoked old fashioned.", hoursAgo: 60, likes: ["u_emma", "u_liam"] },
  { userId: "u_tyler", type: "city", cityId: "nashville", text: "Weekend in Nashville. Broadway is loud, East Nashville is better.", hoursAgo: 72, likes: ["u_jordan", "u_dev"] },
  { userId: "u_maya", type: "achievement", achievementId: "night-owl", hoursAgo: 90, likes: ["u_priya", "u_sofia"] },
  { userId: "u_zoe", type: "plan", placeId: P("denver", "RiNo Mural Walk"), cityId: "denver", text: "Mural walk then dinner in RiNo on Sunday.", hoursAgo: 110, likes: ["u_emma"] },
  { userId: "u_dev", type: "discover", placeId: P("charleston", "Rainbow Row"), cityId: "charleston", hoursAgo: 130, likes: [] },
  { userId: "u_ava", type: "checkin", placeId: P("chapel-hill", "Rosemary Street Yard"), cityId: "chapel-hill", text: "Postgame on Rosemary. It's a lot of blue.", hoursAgo: 150, likes: ["u_dev", "u_maya"] },
];

export function buildSeedFeed(): ActivityItem[] {
  const t = now();
  return SEEDS.map(({ hoursAgo, likes = [], comments = [], ...rest }, i) => ({
    ...rest,
    id: `seed-${i}`,
    at: t - hoursAgo * H,
    likes,
    comments: comments.map(([userId, text, h], j) => ({ id: `seed-${i}-c${j}`, userId, text, at: t - h * H })),
  }));
}

/** One sample group plan you've been invited to, so voting isn't empty on first launch. */
export function buildSeedGroupPlan(): GroupPlan {
  const d = new Date();
  d.setDate(d.getDate() + ((6 - d.getDay() + 7) % 7 || 7));
  const date = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const A = (n: string) => P("austin", n);
  return {
    id: "gp-seed-austin",
    name: "Jordan's birthday crawl",
    cityId: "austin",
    date,
    startTime: "19:00",
    hostId: "u_jordan",
    members: [
      { userId: "u_jordan", status: "host", vibe: "big-night", budget: 2 },
      { userId: "u_tyler", status: "joined", vibe: "big-night", budget: 2 },
      { userId: "u_marcus", status: "joined", vibe: "friends", budget: 3 },
      { userId: "u_noah", status: "joined", vibe: "friends", budget: 2 },
      { userId: "u_zoe", status: "invited" },
      { userId: "me", status: "invited" },
    ],
    candidates: [
      { placeId: A("Pecan & Mesquite"), suggestedBy: "u_jordan", votes: ["u_jordan", "u_tyler", "u_marcus"] },
      { placeId: A("Rainey Porch Bar"), suggestedBy: "u_tyler", votes: ["u_jordan", "u_noah", "u_tyler", "u_marcus"] },
      { placeId: A("Red River Room"), suggestedBy: "u_noah", votes: ["u_tyler", "u_noah"] },
      { placeId: A("Congress Avenue Bridge Bats"), suggestedBy: "u_marcus", votes: ["u_noah", "u_jordan"] },
      { placeId: A("South Congress Yard"), suggestedBy: "u_marcus", votes: ["u_marcus"] },
    ],
    locked: false,
    finalIds: [],
    createdAt: Date.now() - 20 * H,
  };
}
