import type { City } from "@/types";
import { MORE_CITIES } from "./cities.more";

const CORE_CITIES: City[] = [
  {
    id: "new-york",
    kind: "major",
    state: "NY",
    name: "New York",
    short: "NYC",
    country: "United States",
    tagline: "The city that never quite goes home.",
    blurb:
      "Five boroughs, one long night. Tasting counters that seat eight, speakeasies behind laundromats, jazz rooms older than your parents and Bushwick warehouses that don't open until midnight. New York rewards the ones who stay out.",
    timezone: "America/New_York",
    currency: "$",
    center: [40.7306, -73.9866],
    zoom: 12,
    images: [
      "photo-1496442226666-8d4d0e62e6e9",
      "photo-1534430480872-3498386e7856",
      "photo-1485871981521-5b1fd3805eee",
      "photo-1522083165195-3424ed129620",
    ],
    neighborhoods: ["West Village", "Lower East Side", "East Village", "Midtown", "Bushwick", "DUMBO", "Financial District"],
    bestFor: ["Jazz", "Speakeasies", "Late dining", "Rooftops"],
    lastCall: "4:00 AM",
    accent: "#a259ff",
  },
  {
    id: "miami",
    kind: "major",
    state: "FL",
    name: "Miami",
    short: "MIA",
    country: "United States",
    tagline: "Neon, salt air and a 5 AM sunrise.",
    blurb:
      "Miami starts late and runs hot. Dinner at ten, salsa in Little Havana at midnight, then a deco lounge on Ocean Drive until the sky goes pink over the Atlantic. Dress light, pace yourself, and say yes to the boat.",
    timezone: "America/New_York",
    currency: "$",
    center: [25.7907, -80.17],
    zoom: 12,
    images: [
      "photo-1533106497176-45ae19e68ba2",
      "photo-1506966953602-c20cc11f75e3",
      "photo-1535498730771-e735b998cd64",
    ],
    neighborhoods: ["South Beach", "Wynwood", "Little Havana", "Brickell", "Design District", "Downtown"],
    bestFor: ["Clubs", "Latin music", "Waterfront", "Art"],
    lastCall: "5:00 AM",
    accent: "#ff3d8b",
  },
  {
    id: "los-angeles",
    kind: "major",
    state: "CA",
    name: "Los Angeles",
    short: "LA",
    country: "United States",
    tagline: "Golden hour, then everything after.",
    blurb:
      "LA nights are a road trip. Korean barbecue in K-Town, hi-fi listening bars in the Arts District, a rooftop cinema in Hollywood and a slow drive along Mulholland with the whole basin glittering below. Plan your stops; the city is wide.",
    timezone: "America/Los_Angeles",
    currency: "$",
    center: [34.06, -118.33],
    zoom: 11,
    images: [
      "photo-1534190760961-74e8c1c5c3da",
      "photo-1515896769750-31548aa180ed",
      "photo-1444723121867-7a241cacace9",
      "photo-1580655653885-65763b2597d0",
    ],
    neighborhoods: ["Hollywood", "Koreatown", "Arts District", "Echo Park", "Venice", "Santa Monica", "Downtown"],
    bestFor: ["Listening bars", "Views", "Indie shows", "Tacos at 2 AM"],
    lastCall: "2:00 AM",
    accent: "#ff7a1a",
  },
  {
    id: "london",
    kind: "major",
    name: "London",
    short: "LDN",
    country: "United Kingdom",
    tagline: "Old streets, new sounds.",
    blurb:
      "Two thousand years of pubs and it still finds new ways to surprise you. Cocktail apothecaries in Clerkenwell, basement jazz in Soho, immersive theatre in Camden and warehouse sets in Hackney Wick, with the Thames lit up through all of it.",
    timezone: "Europe/London",
    currency: "£",
    center: [51.512, -0.1],
    zoom: 12,
    images: [
      "photo-1513635269975-59663e0ac1ad",
      "photo-1505761671935-60b3a7427bad",
      "photo-1486299267070-83823f5448dd",
      "photo-1529655683826-aba9b3e77383",
    ],
    neighborhoods: ["Soho", "Shoreditch", "Clerkenwell", "South Bank", "Camden", "Hackney Wick", "City of London"],
    bestFor: ["Cocktails", "Theatre", "Jazz", "Warehouse raves"],
    lastCall: "3:00 AM",
    accent: "#3df5ff",
  },
  {
    id: "philadelphia",
    kind: "major",
    state: "PA",
    name: "Philadelphia",
    short: "PHL",
    country: "United States",
    tagline: "Brotherly love, after hours.",
    blurb:
      "Philly is the friend who always knows a place. BYOB pasta on Passyunk, a Rittenhouse speakeasy with a two-page gin list, jazz in Northern Liberties and Boathouse Row glowing over the Schuylkill on the walk home. Unpretentious and very, very good.",
    timezone: "America/New_York",
    currency: "$",
    center: [39.955, -75.16],
    zoom: 13,
    images: [
      "photo-1569761316261-9a8696fa2ca3",
      "photo-1508050919630-b135583b29ab",
      "photo-1575503802870-45de6a6217c8",
    ],
    neighborhoods: ["Rittenhouse", "East Passyunk", "Fishtown", "Old City", "Northern Liberties", "Fairmount"],
    bestFor: ["BYOB dining", "Dive bars", "Jazz", "History"],
    lastCall: "2:00 AM",
    accent: "#ffd166",
  },
];

/** The five original cities with full photography, featured on the homepage hero. */
export const HERO_CITY_IDS = CORE_CITIES.map((c) => c.id);

export const CITIES: City[] = [...CORE_CITIES, ...MORE_CITIES];

export const cityById = (id: string | null | undefined) => CITIES.find((c) => c.id === id);
