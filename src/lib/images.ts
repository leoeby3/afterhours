import type { CategoryId, Place } from "@/types";
import { cityById } from "@/data/cities";

/** Curated Unsplash photo ids per category. Images are served from images.unsplash.com (no key needed). */
const POOLS: Record<CategoryId, string[]> = {
  dining: [
    "photo-1517248135467-4c7edcad34c4", "photo-1414235077428-338989a2e8c0", "photo-1555396273-367ea4eb4db5",
    "photo-1552566626-52f8b828add9", "photo-1559339352-11d035aa65de", "photo-1544148103-0773bf10d330",
    "photo-1424847651672-bf20a4b0982b", "photo-1466978913421-dad2ebd01d17", "photo-1504674900247-0877df9cc836",
    "photo-1579584425555-c3ce17fd4351",
  ],
  nightlife: [
    "photo-1514933651103-005eec06c04b", "photo-1470337458703-46ad1756a187", "photo-1572116469696-31de0f17cc34",
    "photo-1543007630-9710e4a00a20", "photo-1551024709-8f23befc6f87", "photo-1536935338788-846bb9981813",
    "photo-1525268323446-0505b6fe7778", "photo-1566417713940-fe7c737a9ef2",
  ],
  music: [
    "photo-1516450360452-9312f5e86fc7", "photo-1501386761578-eac5c94b800a", "photo-1493225457124-a3eb161ffa5f",
    "photo-1470229722913-7c0e2dbbafd3", "photo-1429962714451-bb934ecdc4ec", "photo-1514525253161-7a46d19cd819",
    "photo-1459749411175-04bf5292ceea", "photo-1415201364774-f6f0bb35f28f",
  ],
  entertainment: [
    "photo-1503095396549-807759245b35", "photo-1478720568477-152d9b164e26", "photo-1489599849927-2ee91cede3ba",
    "photo-1507608616759-54f48f0af0ee", "photo-1492684223066-81342ee5ff30",
  ],
  attraction: [
    "photo-1496442226666-8d4d0e62e6e9", "photo-1513635269975-59663e0ac1ad", "photo-1534190760961-74e8c1c5c3da",
  ],
  social: [
    "photo-1511795409834-ef04bbd61622", "photo-1533174072545-7a4b6ad7a6c3", "photo-1525268323446-0505b6fe7778",
    "photo-1514933651103-005eec06c04b",
  ],
  experience: [
    "photo-1492684223066-81342ee5ff30", "photo-1511795409834-ef04bbd61622", "photo-1533174072545-7a4b6ad7a6c3",
    "photo-1506157786151-b8491531f063", "photo-1508700115892-45ecd05ae2ad",
  ],
};

export function unsplash(id: string, w = 1200, q = 75) {
  return `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=${q}`;
}

function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return Math.abs(h);
}

/** Ordered list of photo ids for a place: its own images first, then category picks. */
export function placePhotoIds(place: Place): string[] {
  const city = cityById(place.cityId);
  // Landmarks only ever show photos of their own city; otherwise generated art (never another city's skyline).
  if (place.category === "attraction") return Array.from(new Set([...(place.images ?? []), ...(city?.images ?? [])]));
  const pool = POOLS[place.category];
  const h = hash(place.id);
  const picks = [0, 1, 2].map((i) => pool[(h + i * 3) % pool.length]);
  const ids = [...(place.images ?? []), ...picks];
  return Array.from(new Set(ids));
}

export const placeImages = (place: Place, w = 1200) => placePhotoIds(place).map((id) => unsplash(id, w));
export const cityImages = (cityId: string, w = 1600) => (cityById(cityId)?.images ?? []).map((id) => unsplash(id, w));
