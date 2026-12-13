/**
 * DEMO ACCOUNTS. Every profile here is fictional sample data that ships with the
 * preview so the social features aren't empty. They are not real people, they do
 * not receive messages, and their locations are invented sample locations.
 */
import type { FriendStatus, UserProfile, UserStats } from "@/models";
import { PLACES } from "@/data/places";

const DAY = 86400000;
const now = Date.now();

type Seed = [id: string, name: string, username: string, university: string | undefined, hometown: string, favs: string[], bio: string, hue: [string, string], joinedDaysAgo: number];

const SEEDS: Seed[] = [
  ["u_maya", "Maya Okafor", "mayaafterdark", "Penn State", "Philadelphia, PA", ["state-college", "philadelphia", "new-york"], "Jazz basements > clubs. Will drive three hours for a good taco.", ["#a259ff", "#ff3d8b"], 410],
  ["u_jordan", "Jordan Reyes", "jreyes", "UT Austin", "Dallas, TX", ["austin", "dallas", "new-orleans"], "Red River regular. Self-appointed brisket critic.", ["#ff7a1a", "#ffd166"], 380],
  ["u_priya", "Priya Nair", "priyanights", "Michigan", "Chicago, IL", ["ann-arbor", "chicago", "london"], "Cocktail nerd, listening-bar collector, Big House on Saturdays.", ["#3df5ff", "#5b8cff"], 355],
  ["u_tyler", "Tyler Brooks", "tbrooks", "Alabama", "Nashville, TN", ["tuscaloosa", "nashville", "atlanta"], "Roll Tide, then Broadway. Always the designated playlist guy.", ["#ff4d6d", "#ffb547"], 300],
  ["u_sofia", "Sofia Marchetti", "sofiam", undefined, "Boston, MA", ["boston", "new-york", "miami"], "North End pasta loyalist. Rooftops in summer, pubs in winter.", ["#ff9b5c", "#a259ff"], 290],
  ["u_dev", "Dev Patel", "devp", "UGA", "Atlanta, GA", ["athens-ga", "atlanta", "charleston"], "Indie shows on weeknights, Sanford on Saturdays.", ["#ff4d5e", "#3ddc97"], 260],
  ["u_ava", "Ava Chen", "avachen", "UNC", "Raleigh, NC", ["chapel-hill", "raleigh", "washington-dc"], "Franklin Street after every Duke game. Coffee first, always.", ["#7bafd4", "#c79bff"], 245],
  ["u_marcus", "Marcus Hill", "marcushill", "Florida", "Tampa, FL", ["gainesville", "tampa", "miami"], "Gator by day, salsa by night. Ask me about Cuban sandwiches.", ["#fa4616", "#5b8cff"], 230],
  ["u_emma", "Emma Lindqvist", "emmal", "Wisconsin", "Minneapolis, MN", ["madison", "chicago", "denver"], "Lake sunsets and cheese curds. Professional supper-club reviewer.", ["#ff4757", "#ffd166"], 210],
  ["u_noah", "Noah Kim", "noahk", "Arizona State", "San Diego, CA", ["tempe", "las-vegas", "san-diego"], "Pool deck > dance floor. Vegas trip organizer, unpaid.", ["#ffc627", "#ff3df0"], 190],
  ["u_zoe", "Zoe Martin", "zoemartin", "CU Boulder", "Denver, CO", ["boulder", "denver", "san-francisco"], "Red Rocks or bust. Sunset hikes, then Pearl Street.", ["#e8cf8c", "#8ad1ff"], 175],
  ["u_liam", "Liam O'Connor", "liamoc", "Notre Dame", "Chicago, IL", ["south-bend", "chicago", "boston"], "Pubs with live trad sessions. Golden Dome tour guide (unofficially).", ["#d9a91a", "#4dd2ff"], 160],
  ["u_harper", "Harper Wells", "harperwells", "Clemson", "Charleston, SC", ["clemson", "charleston"], "Lake days and King Street nights.", ["#ff8a3d", "#c79bff"], 150],
  ["u_diego", "Diego Alvarez", "diegoa", "Florida State", "Miami, FL", ["tallahassee", "miami"], "Reggaeton playlist curator. Will find the best Cuban coffee.", ["#d98aa0", "#ffd166"], 140],
  ["u_chloe", "Chloe Dubois", "chloed", "UVA", "Washington, DC", ["charlottesville", "washington-dc"], "Vineyards, jazz rooms and long dinners.", ["#ff8f33", "#5b8cff"], 130],
  ["u_isaac", "Isaac Thompson", "ithompson", "Tennessee", "Knoxville, TN", ["knoxville", "nashville"], "Bluegrass jams and rooftop sunsets.", ["#ff9a2e", "#3df5ff"], 120],
  ["u_nina", "Nina Rossi", "ninarossi", "Syracuse", "Brooklyn, NY", ["syracuse", "new-york"], "Dome-loud on game nights, cozy otherwise.", ["#ff7a1a", "#a259ff"], 115],
  ["u_omar", "Omar Haddad", "omarh", "Purdue", "Indianapolis, IN", ["west-lafayette", "chicago"], "Engineer by day, comedy-club regular by night.", ["#d8c297", "#3ddc97"], 100],
  ["u_grace", "Grace Park", "gracep", "Oregon", "Portland, OR", ["eugene", "san-francisco"], "Food carts, breweries and Duck Saturdays.", ["#fee123", "#3ddc97"], 95],
  ["u_ben", "Ben Carter", "bencarter", "Virginia Tech", "Pittsburgh, PA", ["blacksburg", "pittsburgh"], "Mountain views and pierogies. Simple man.", ["#ff8a3a", "#ff4d6d"], 90],
  ["u_lucy", "Lucy Grant", "lucyg", "UVM", "Portland, ME", ["burlington", "boston"], "Craft beer and lake sunsets.", ["#ffd416", "#3ddc97"], 80],
  ["u_kai", "Kai Nakamura", "kai.n", "Ole Miss", "Memphis, TN", ["oxford-ms", "new-orleans"], "Blues on the Square, beignets at sunrise.", ["#ff5068", "#5b8cff"], 70],
  ["u_ella", "Ella Johnson", "ellaj", "Michigan State", "Detroit, MI", ["east-lansing", "ann-arbor"], "Comedy open mics and late pizza.", ["#3ddc97", "#c79bff"], 60],
  ["u_sam", "Sam Rivera", "samr", "Indiana", "Louisville, KY", ["bloomington", "nashville"], "Hoops season is a lifestyle.", ["#ff4d4d", "#ffb547"], 55],
  ["u_riley", "Riley Morgan", "rileym", "West Virginia", "Pittsburgh, PA", ["morgantown", "pittsburgh"], "Country roads, then High Street.", ["#eaaa00", "#5b8cff"], 50],
  ["u_jade", "Jade Williams", "jadew", "Delaware", "Wilmington, DE", ["newark-de", "philadelphia"], "Main Street brunch champion.", ["#4d9bff", "#ffd166"], 45],
  ["u_max", "Max Fischer", "maxf", "Miami (OH)", "Cincinnati, OH", ["oxford-oh", "chicago"], "Uptown bar trivia captain.", ["#ff4458", "#3df5ff"], 40],
  ["u_tess", "Tess Howard", "tessh", "South Carolina", "Greenville, SC", ["columbia-sc", "charleston"], "Five Points regular, Rainbow Row photographer.", ["#ff5a6a", "#ffd1a3"], 35],
  ["u_owen", "Owen Price", "owenp", "NC State", "Charlotte, NC", ["raleigh", "charlotte"], "Food halls and brewery patios.", ["#ff4040", "#4dd8c0"], 30],
];

export const DEMO_USERS: UserProfile[] = SEEDS.map(([id, name, username, university, hometown, favs, bio, hue, days]) => ({
  id, name, username, university, hometown, favoriteCities: favs, bio, avatarHue: hue, joinedAt: now - days * DAY, isDemo: true,
}));

export const demoUserById = (id: string) => DEMO_USERS.find((u) => u.id === id);

/** Initial social graph for a new visitor. */
export const INITIAL_FRIENDS = ["u_maya", "u_jordan", "u_priya", "u_tyler", "u_sofia", "u_dev", "u_ava", "u_marcus", "u_emma", "u_noah", "u_zoe", "u_liam"];
export const INITIAL_REQUESTS_IN = ["u_kai", "u_ella", "u_sam"];

/** Look up a place id by city + name (keeps the seed data readable). */
export function placeIdByName(cityId: string, name: string): string {
  const p = PLACES.find((x) => x.cityId === cityId && x.name === name);
  if (!p) throw new Error(`Demo seed references unknown place: ${cityId} / ${name}`);
  return p.id;
}

const near = (placeId: string, dx = 0.0004, dy = -0.0003): [number, number] => {
  const p = PLACES.find((x) => x.id === placeId)!;
  return [p.coords[0] + dy, p.coords[1] + dx];
};

const P = placeIdByName;

/**
 * SAMPLE statuses. These are invented and labeled as sample data in the UI.
 * There is no real tracking: nothing here updates on its own.
 */
export const DEMO_STATUS: Record<string, FriendStatus> = (() => {
  const live = (placeId: string, label: string, cityId: string, minutesAgo: number) => ({ coords: near(placeId), cityId, label, minutesAgo });
  return {
    u_maya: {
      live: live(P("state-college", "Calder Alley Sound"), "Calder Alley Sound", "state-college", 12),
      plans: [{ placeId: P("new-york", "Low Lights Jazz Club"), dayOffset: 5, time: "22:30" }],
      interested: [P("philadelphia", "The Keystone Room"), P("new-orleans", "Frenchmen Street Jazz Room")],
    },
    u_jordan: {
      live: live(P("austin", "Red River Room"), "Red River Room", "austin", 4),
      plans: [{ placeId: P("austin", "Pecan & Mesquite"), dayOffset: 1, time: "18:30" }, { placeId: P("new-orleans", "Frenchmen Street Jazz Room"), dayOffset: 12, time: "21:00" }],
      interested: [P("dallas", "Ellum Electric")],
    },
    u_priya: {
      live: live(P("chicago", "Green Line Blues"), "Green Line Blues", "chicago", 26),
      plans: [{ placeId: P("ann-arbor", "Kerrytown Jazz Cellar"), dayOffset: 3, time: "21:00" }],
      interested: [P("london", "The Apothecary"), P("chicago", "Steel & Saffron")],
    },
    u_tyler: {
      live: live(P("nashville", "Neon Boot Honky-Tonk"), "Neon Boot Honky-Tonk", "nashville", 8),
      plans: [{ placeId: P("tuscaloosa", "Crimson Corner"), dayOffset: 6, time: "11:00" }],
      interested: [P("nashville", "The Songwriter's Porch")],
    },
    u_sofia: {
      plans: [{ placeId: P("boston", "Seaport Oyster Bar"), dayOffset: 2, time: "19:00" }, { placeId: P("miami", "Moonlight Bay Sail"), dayOffset: 20, time: "19:30" }],
      interested: [P("new-york", "Nonna Velvet"), P("boston", "Back Bay Snug")],
    },
    u_dev: {
      plans: [{ placeId: P("athens-ga", "Porchlight Club"), dayOffset: 0, time: "22:00" }],
      interested: [P("atlanta", "West Midtown Sound"), P("charleston", "Steeple Rooftop")],
    },
    u_ava: {
      plans: [{ placeId: P("washington-dc", "U Street Jazz Room"), dayOffset: 9, time: "21:30" }],
      interested: [P("chapel-hill", "The Cat's Back Room")],
    },
    u_marcus: {
      live: live(P("gainesville", "Gator Tail Lounge"), "Gator Tail Lounge", "gainesville", 41),
      plans: [{ placeId: P("tampa", "Séptima Salsa Club"), dayOffset: 4, time: "22:00" }],
      interested: [P("miami", "Cuatro Tiempos")],
    },
    u_emma: {
      plans: [{ placeId: P("madison", "Isthmus Supper Club"), dayOffset: 1, time: "19:00" }],
      interested: [P("denver", "Red Rocks Amphitheatre"), P("chicago", "Wrigleyville Beer Garden")],
    },
    u_noah: {
      plans: [{ placeId: P("las-vegas", "Neon Pool Club"), dayOffset: 14, time: "13:00" }],
      interested: [P("tempe", "Sun Devil Rooftop"), P("san-diego", "Gaslamp Rooftop")],
    },
    u_zoe: {
      live: live(P("boulder", "Pearl Street Apothecary"), "Pearl Street Apothecary", "boulder", 17),
      plans: [{ placeId: P("denver", "Red Rocks Amphitheatre"), dayOffset: 7, time: "19:30" }],
      interested: [P("san-francisco", "SoMa Sound Lab")],
    },
    u_liam: {
      plans: [{ placeId: P("south-bend", "The Shamrock Pub"), dayOffset: 2, time: "20:00" }],
      interested: [P("boston", "Back Bay Snug"), P("chicago", "Green Line Blues")],
    },
  };
})();

/** Sample leaderboard stats for demo accounts. */
export const DEMO_STATS: Record<string, UserStats> = Object.fromEntries(
  DEMO_USERS.map((u, i) => {
    const h = [...u.id].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) >>> 0;
    const places = 6 + (h % 38);
    const cities = Math.max(u.favoriteCities.length, 1 + (h % 9));
    const events = (h >> 3) % 12;
    const plans = 1 + ((h >> 5) % 10);
    const discoveries = 4 + ((h >> 7) % 30);
    const late = (h >> 9) % 14;
    const weekPoints = 40 + ((h >> 11) % 420) - i * 3;
    const cityPoints: Record<string, number> = {};
    u.favoriteCities.forEach((c, j) => { cityPoints[c] = Math.round(weekPoints * (j === 0 ? 1.6 : 0.7) + (h % 50)); });
    return [u.id, {
      weekPoints: Math.max(25, weekPoints), totalPoints: places * 10 + cities * 50 + events * 25 + plans * 15 + discoveries * 5,
      placesExplored: places, citiesVisited: cities, eventsAttended: events, plansCreated: plans, discoveries, lateNights: late, friends: 6 + ((h >> 13) % 30), cityPoints,
    }];
  }),
);

/** Badges demo users have earned (sample). */
export const DEMO_BADGES: Record<string, string[]> = {
  u_maya: ["night-owl", "city-explorer", "first-night"],
  u_jordan: ["local-legend", "weekend-warrior", "night-owl"],
  u_priya: ["city-explorer", "road-tripper", "tastemaker"],
  u_tyler: ["weekend-warrior", "social-butterfly"],
  u_sofia: ["city-explorer", "planner"],
  u_dev: ["night-owl", "tastemaker"],
  u_ava: ["planner", "first-night"],
  u_marcus: ["weekend-warrior", "night-owl"],
  u_emma: ["road-tripper", "city-explorer"],
  u_noah: ["planner", "road-tripper"],
  u_zoe: ["local-legend", "city-explorer"],
  u_liam: ["first-night", "social-butterfly"],
};
