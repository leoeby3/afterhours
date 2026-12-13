export type CategoryId = "dining" | "nightlife" | "music" | "entertainment" | "attraction" | "experience";
export type VibeId = "date" | "big-night" | "low-key" | "culture" | "friends";
export type Price = 1 | 2 | 3 | 4;
export type Slot = "early" | "prime" | "late";

export interface City {
  id: string;
  name: string;
  short: string;
  country: string;
  tagline: string;
  blurb: string;
  timezone: string;
  currency: string;
  center: [number, number];
  zoom: number;
  images: string[];
  neighborhoods: string[];
  bestFor: string[];
  lastCall: string;
  accent: string;
}

export interface Place {
  id: string;
  cityId: string;
  name: string;
  category: CategoryId;
  kind: string;
  neighborhood: string;
  address: string;
  coords: [number, number];
  price: Price;
  /** Estimated spend per person, in the city's currency */
  spend: number;
  rating: number;
  reviews: number;
  short: string;
  story: string;
  tip: string;
  tags: string[];
  vibes: VibeId[];
  hours: string;
  slot: Slot;
  /** Typical time spent, in minutes */
  duration: number;
  featured?: boolean;
  images?: string[];
}

export interface Stop {
  uid: string;
  placeId: string;
  time: string; // "HH:MM", 24h; values past midnight are stored as e.g. "00:30"
  note: string;
}

export interface Night {
  id: string;
  name: string;
  cityId: string | null;
  date: string; // yyyy-mm-dd
  partySize: number;
  stops: Stop[];
  createdAt: number;
  updatedAt: number;
}
