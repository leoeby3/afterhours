/**
 * Events data source. The app talks to an EventsProvider, never to the sample
 * data directly, so a real events API (Ticketmaster, Eventbrite, a campus
 * calendar feed…) can be plugged in by implementing this interface.
 */
import type { EventCategory, EventItem } from "@/models";
import { buildSampleEvents } from "@/data/demo/events";

export interface EventQuery {
  cityId?: string | null;
  category?: EventCategory | null;
  from?: string; // yyyy-mm-dd
  to?: string;
  maxPrice?: number | null;
  text?: string;
}

export interface EventsProvider {
  readonly name: string;
  /** true when listings are invented demo data */
  readonly isSample: boolean;
  list(q?: EventQuery): EventItem[];
  get(id: string): EventItem | undefined;
}

class SampleEventsProvider implements EventsProvider {
  readonly name = "AFTERHOURS sample events";
  readonly isSample = true;
  private events = buildSampleEvents();

  list(q: EventQuery = {}) {
    const t = q.text?.trim().toLowerCase();
    return this.events.filter((e) =>
      (!q.cityId || e.cityId === q.cityId) &&
      (!q.category || e.category === q.category) &&
      (!q.from || e.date >= q.from) &&
      (!q.to || e.date <= q.to) &&
      (q.maxPrice == null || e.price <= q.maxPrice) &&
      (!t || [e.title, e.venue, e.description, ...e.tags].join(" ").toLowerCase().includes(t)),
    );
  }

  get(id: string) {
    return this.events.find((e) => e.id === id);
  }
}

export const events: EventsProvider = new SampleEventsProvider();

export const EVENT_CATEGORIES: { id: EventCategory; label: string; emoji: string; color: string }[] = [
  { id: "concert", label: "Concerts", emoji: "🎸", color: "#ff3d8b" },
  { id: "university", label: "University", emoji: "🎓", color: "#5b8cff" },
  { id: "sports", label: "Sports", emoji: "🏟️", color: "#3ddc97" },
  { id: "festival", label: "Festivals", emoji: "🎪", color: "#ffd166" },
  { id: "entertainment", label: "Entertainment", emoji: "🎭", color: "#a259ff" },
  { id: "social", label: "Social", emoji: "🥂", color: "#ff7a1a" },
];
export const eventCategory = (id: EventCategory) => EVENT_CATEGORIES.find((c) => c.id === id)!;
