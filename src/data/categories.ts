import { Disc3, Drama, Landmark, Martini, Sparkles, Users, UtensilsCrossed, type LucideIcon } from "lucide-react";
import type { CategoryId, VibeId } from "@/types";

export interface CategoryMeta {
  id: CategoryId;
  label: string;
  plural: string;
  icon: LucideIcon;
  color: string;
  blurb: string;
}

export const CATEGORIES: CategoryMeta[] = [
  { id: "dining", label: "Dining", plural: "Restaurants", icon: UtensilsCrossed, color: "#ff7a1a", blurb: "Tasting counters, late kitchens and tables worth the wait." },
  { id: "nightlife", label: "Nightlife", plural: "Bars & clubs", icon: Martini, color: "#a259ff", blurb: "Speakeasies, rooftops and rooms that go until close." },
  { id: "music", label: "Music", plural: "Music venues", icon: Disc3, color: "#ff3d8b", blurb: "Jazz basements, warehouse floors and hi-fi bars." },
  { id: "entertainment", label: "Entertainment", plural: "Entertainment", icon: Drama, color: "#5b8cff", blurb: "Comedy, cinema, theatre and games." },
  { id: "attraction", label: "Attractions", plural: "Attractions", icon: Landmark, color: "#ffd166", blurb: "Landmarks and views that hit different at night." },
  { id: "experience", label: "Experiences", plural: "Experiences", icon: Sparkles, color: "#3df5ff", blurb: "Boats, drives and nights you'll tell stories about." },
  { id: "social", label: "Hangouts", plural: "Social hangouts", icon: Users, color: "#c6ff3d", blurb: "Beer gardens, food-truck parks and lawns where everyone meets up." },
];

export const categoryMeta = (id: CategoryId) => CATEGORIES.find((c) => c.id === id)!;

export const VIBES: { id: VibeId; label: string; emoji: string }[] = [
  { id: "date", label: "Date night", emoji: "🌙" },
  { id: "big-night", label: "Big night out", emoji: "⚡" },
  { id: "friends", label: "With friends", emoji: "🥂" },
  { id: "low-key", label: "Low-key", emoji: "🕯️" },
  { id: "culture", label: "Culture fix", emoji: "🎷" },
];
