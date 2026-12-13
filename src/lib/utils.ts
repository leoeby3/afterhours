import { clsx, type ClassValue } from "clsx";
import type { Night, Stop } from "@/types";
import { placeById } from "@/data/places";

export const cn = (...v: ClassValue[]) => clsx(v);

export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);

export const priceLabel = (p: number) => "$".repeat(p);

export function money(n: number, currency = "$") {
  return `${currency}${Math.round(n).toLocaleString("en-US")}`;
}

/** "21:30" → minutes since 18:00 (an evening-anchored clock so 00:30 sorts after 23:30). */
export function eveningMinutes(t: string) {
  const [h, m] = t.split(":").map(Number);
  let mins = h * 60 + m;
  if (h < 12) mins += 24 * 60; // after midnight
  return mins;
}

export function fromMinutes(mins: number) {
  const m = ((mins % 1440) + 1440) % 1440;
  const h = Math.floor(m / 60);
  const mm = m % 60;
  return `${String(h).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
}

export function formatTime(t: string) {
  const [h, m] = t.split(":").map(Number);
  const suffix = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, "0")} ${suffix}`;
}

export function formatDuration(mins: number) {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (!h) return `${m} min`;
  return m ? `${h}h ${m}m` : `${h}h`;
}

export const roundTo15 = (mins: number) => Math.round(mins / 15) * 15;

/** Suggested time for a new stop appended after the given stops. */
export function nextStopTime(stops: Stop[]) {
  if (!stops.length) return "19:30";
  const last = stops[stops.length - 1];
  const place = placeById(last.placeId);
  return fromMinutes(roundTo15(eveningMinutes(last.time) + (place?.duration ?? 90) + 20));
}

/** Re-space stops back-to-back from the first stop's time. */
export function reflowStops(stops: Stop[]): Stop[] {
  if (!stops.length) return stops;
  let cursor = eveningMinutes(stops[0].time);
  return stops.map((s, i) => {
    if (i > 0) cursor = roundTo15(cursor);
    const out = { ...s, time: fromMinutes(cursor) };
    cursor += (placeById(s.placeId)?.duration ?? 90) + 20;
    return out;
  });
}

export function nightTotals(night: Pick<Night, "stops" | "partySize">) {
  const places = night.stops.map((s) => placeById(s.placeId)).filter(Boolean);
  const perPerson = places.reduce((sum, p) => sum + (p?.spend ?? 0), 0);
  const sorted = [...night.stops].sort((a, b) => eveningMinutes(a.time) - eveningMinutes(b.time));
  const first = sorted[0];
  const last = sorted[sorted.length - 1];
  const start = first ? eveningMinutes(first.time) : 0;
  const end = last ? eveningMinutes(last.time) + (placeById(last.placeId)?.duration ?? 90) : 0;
  return { perPerson, total: perPerson * Math.max(1, night.partySize), start, end, span: end - start, count: places.length };
}

export function localTime(tz: string, date = new Date()) {
  return new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZone: tz }).format(date);
}

export function todayISO() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function formatDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
}

export function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function timeAgo(at: number, now = Date.now()) {
  const m = Math.max(0, Math.round((now - at) / 60000));
  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.round(h / 24);
  if (d < 7) return `${d}d ago`;
  return new Date(at).toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export function dayLabel(offset: number) {
  if (offset === 0) return "Tonight";
  if (offset === 1) return "Tomorrow";
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return d.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
}

/** "2026-12-19" → "Dec 19" */
export function shortDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}
