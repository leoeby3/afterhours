/**
 * Data models for the social layer. These are shaped so the localStorage-backed
 * repositories in src/services can later be swapped for a real API without
 * touching UI components.
 */
import type { VibeId } from "./types";

export type UserId = string;

export interface UserProfile {
  id: UserId;
  username: string;
  name: string;
  bio: string;
  university?: string;
  hometown?: string;
  favoriteCities: string[];
  /** data: URL or remote URL. Falls back to a generated monogram. */
  avatarUrl?: string;
  /** two colors for the generated avatar */
  avatarHue: [string, string];
  joinedAt: number;
  /** Sample accounts that ship with the demo. Never a real person. */
  isDemo: boolean;
}

export interface FriendRequest { userId: UserId; at: number }

export interface FriendGroup {
  id: string;
  name: string;
  emoji: string;
  memberIds: UserId[];
  createdAt: number;
}

export type ShareAudience = "all" | "selected" | "nobody";

export interface SharingSettings {
  /** Location sharing is OFF until the user explicitly turns it on. */
  enabled: boolean;
  audience: ShareAudience;
  selectedIds: UserId[];
  paused: boolean;
  /** Share upcoming plans (separate from location) */
  sharePlans: boolean;
}

/** A location the user chose to share. Always venue-level or rounded, never raw GPS. */
export interface SharedSpot {
  label: string;
  cityId: string;
  coords: [number, number];
  placeId?: string;
  source: "venue" | "approximate-device";
  at: number;
}

/** What a friend has chosen to share. For demo users these are labeled sample data. */
export interface FriendStatus {
  live?: { coords: [number, number]; cityId: string; label: string; minutesAgo: number };
  plans: { placeId: string; dayOffset: number; time: string }[];
  interested: string[];
}

export type ActivityType = "plan" | "discover" | "event" | "checkin" | "achievement" | "city" | "visit";

export interface ActivityComment { id: string; userId: UserId; text: string; at: number }

export interface ActivityItem {
  id: string;
  userId: UserId;
  type: ActivityType;
  at: number;
  placeId?: string;
  eventId?: string;
  cityId?: string;
  achievementId?: string;
  text?: string;
  likes: UserId[];
  comments: ActivityComment[];
}

export type EventCategory = "concert" | "university" | "sports" | "festival" | "entertainment" | "social";

export interface EventItem {
  id: string;
  cityId: string;
  title: string;
  category: EventCategory;
  /** yyyy-mm-dd */
  date: string;
  time: string;
  venue: string;
  placeId?: string;
  price: number; // 0 = free
  description: string;
  tags: string[];
  /** Where this listing came from. "sample" = invented demo data, not a real event. */
  source: "sample" | "api";
  goingIds: UserId[];
  interestedIds: UserId[];
}

export type Rsvp = "going" | "interested";

export interface PointsEntry {
  id: string;
  kind: "explore" | "city" | "event" | "plan" | "discover";
  points: number;
  refId: string;
  cityId?: string;
  /** logged between 10pm and 4am */
  late?: boolean;
  at: number;
}

export interface UserStats {
  weekPoints: number;
  totalPoints: number;
  placesExplored: number;
  citiesVisited: number;
  eventsAttended: number;
  plansCreated: number;
  discoveries: number;
  lateNights: number;
  friends: number;
  /** points earned per city */
  cityPoints: Record<string, number>;
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  emoji: string;
  color: string;
  /** progress 0..1 given stats */
  progress: (s: UserStats) => number;
  goal: string;
}

export interface GroupMember {
  userId: UserId;
  status: "host" | "joined" | "invited" | "declined";
  vibe?: VibeId;
  budget?: 1 | 2 | 3 | 4;
}

export interface Candidate { placeId: string; suggestedBy: UserId; votes: UserId[] }

export interface GroupPlan {
  id: string;
  name: string;
  cityId: string;
  date: string;
  startTime: string;
  hostId: UserId;
  members: GroupMember[];
  candidates: Candidate[];
  locked: boolean;
  /** final itinerary order (place ids) once locked */
  finalIds: string[];
  createdAt: number;
}
