import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { Night, Stop } from "@/types";
import { placeById } from "@/data/places";
import { cityById } from "@/data/cities";
import { nextStopTime, reflowStops, todayISO, uid } from "@/lib/utils";

export const emptyNight = (cityId: string | null = null): Night => ({
  id: uid(),
  name: cityId ? `A night in ${cityById(cityId)?.name ?? "the city"}` : "Tonight",
  cityId,
  date: todayISO(),
  partySize: 2,
  stops: [],
  createdAt: Date.now(),
  updatedAt: Date.now(),
});

export type AddResult = "added" | "exists" | "conflict" | "missing";

interface State {
  favorites: string[];
  night: Night;
  savedNights: Night[];
  recent: string[];
  toggleFavorite: (placeId: string) => boolean;
  isFavorite: (placeId: string) => boolean;
  addStop: (placeId: string, opts?: { force?: boolean }) => AddResult;
  removeStop: (uid: string) => void;
  moveStop: (from: number, to: number) => void;
  reorderStops: (order: string[]) => void;
  updateStop: (uid: string, patch: Partial<Stop>) => void;
  updateNight: (patch: Partial<Pick<Night, "name" | "date" | "partySize" | "cityId">>) => void;
  reflow: () => void;
  sortByTime: () => void;
  loadNight: (night: Night) => void;
  resetNight: (cityId?: string | null) => void;
  saveNight: () => Night | null;
  deleteSavedNight: (id: string) => void;
  pushRecent: (placeId: string) => void;
}

const touch = (n: Night): Night => ({ ...n, updatedAt: Date.now() });

export const useStore = create<State>()(
  persist(
    (set, get) => ({
      favorites: [],
      night: emptyNight(),
      savedNights: [],
      recent: [],

      toggleFavorite: (placeId) => {
        const has = get().favorites.includes(placeId);
        set({ favorites: has ? get().favorites.filter((f) => f !== placeId) : [placeId, ...get().favorites] });
        return !has;
      },
      isFavorite: (placeId) => get().favorites.includes(placeId),

      addStop: (placeId, opts) => {
        const place = placeById(placeId);
        if (!place) return "missing";
        let night = get().night;
        if (night.stops.some((s) => s.placeId === placeId)) return "exists";
        if (night.stops.length && night.cityId && night.cityId !== place.cityId) {
          if (!opts?.force) return "conflict";
          night = emptyNight(place.cityId);
        }
        const cityId = night.cityId ?? place.cityId;
        const isDefaultName = !night.stops.length && (night.name === "Tonight" || night.name.startsWith("A night in"));
        const stop: Stop = { uid: uid(), placeId, time: nextStopTime(night.stops), note: "" };
        set({
          night: touch({
            ...night,
            cityId,
            name: isDefaultName ? `A night in ${cityById(cityId)?.name}` : night.name,
            stops: [...night.stops, stop],
          }),
        });
        return "added";
      },
      removeStop: (id) => {
        const night = get().night;
        const stops = night.stops.filter((s) => s.uid !== id);
        set({ night: touch({ ...night, stops }) });
      },
      moveStop: (from, to) => {
        const night = get().night;
        if (to < 0 || to >= night.stops.length || from === to) return;
        const stops = [...night.stops];
        const [s] = stops.splice(from, 1);
        stops.splice(to, 0, s);
        // keep the time slots in place, so moving a stop swaps it into that slot
        const times = night.stops.map((x) => x.time);
        set({ night: touch({ ...night, stops: stops.map((x, i) => ({ ...x, time: times[i] })) }) });
      },
      reorderStops: (order) => {
        const night = get().night;
        const byId = new Map(night.stops.map((s) => [s.uid, s]));
        const times = night.stops.map((x) => x.time);
        const stops = order.map((id) => byId.get(id)).filter(Boolean) as Stop[];
        if (stops.length !== night.stops.length) return;
        set({ night: touch({ ...night, stops: stops.map((x, i) => ({ ...x, time: times[i] })) }) });
      },
      updateStop: (id, patch) => {
        const night = get().night;
        set({ night: touch({ ...night, stops: night.stops.map((s) => (s.uid === id ? { ...s, ...patch } : s)) }) });
      },
      updateNight: (patch) => set({ night: touch({ ...get().night, ...patch }) }),
      reflow: () => {
        const night = get().night;
        set({ night: touch({ ...night, stops: reflowStops(night.stops) }) });
      },
      sortByTime: () => {
        const night = get().night;
        const key = (t: string) => { const [h, m] = t.split(":").map(Number); return (h < 12 ? h + 24 : h) * 60 + m; };
        set({ night: touch({ ...night, stops: [...night.stops].sort((a, b) => key(a.time) - key(b.time)) }) });
      },
      loadNight: (n) => set({ night: { ...n, stops: n.stops.map((s) => ({ ...s })), updatedAt: Date.now() } }),
      resetNight: (cityId = null) => set({ night: emptyNight(cityId) }),
      saveNight: () => {
        const night = get().night;
        if (!night.stops.length) return null;
        const saved = { ...night, updatedAt: Date.now() };
        const others = get().savedNights.filter((n) => n.id !== night.id);
        set({ savedNights: [saved, ...others] });
        return saved;
      },
      deleteSavedNight: (id) => set({ savedNights: get().savedNights.filter((n) => n.id !== id) }),
      pushRecent: (placeId) => set({ recent: [placeId, ...get().recent.filter((r) => r !== placeId)].slice(0, 12) }),
    }),
    {
      name: "afterhours:v1",
      storage: createJSONStorage(() => localStorage),
      version: 1,
      partialize: (s) => ({ favorites: s.favorites, night: s.night, savedNights: s.savedNights, recent: s.recent }),
    },
  ),
);

/* ── Ephemeral UI state: toasts and confirm dialog ── */
export interface Toast { id: string; title: string; body?: string; tone?: "volt" | "ember" | "neutral"; action?: { label: string; to: string } }

interface UIState {
  toasts: Toast[];
  toast: (t: Omit<Toast, "id">) => void;
  dismiss: (id: string) => void;
  confirm: null | { title: string; body: string; confirmLabel: string; onConfirm: () => void };
  ask: (c: NonNullable<UIState["confirm"]>) => void;
  closeConfirm: () => void;
}

export const useUI = create<UIState>()((set, get) => ({
  toasts: [],
  toast: (t) => {
    const id = uid();
    set({ toasts: [...get().toasts.slice(-2), { ...t, id }] });
    setTimeout(() => get().dismiss(id), 3800);
  },
  dismiss: (id) => set({ toasts: get().toasts.filter((t) => t.id !== id) }),
  confirm: null,
  ask: (c) => set({ confirm: c }),
  closeConfirm: () => set({ confirm: null }),
}));
