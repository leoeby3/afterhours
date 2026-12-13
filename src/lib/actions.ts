import { useCallback } from "react";
import { useStore, useUI } from "@/store/useStore";
import { placeById } from "@/data/places";
import { cityById } from "@/data/cities";
import { useSocial } from "@/store/social";

/** Add a place to tonight's plan, with toasts and a confirm when the plan is in another city. */
export function useAddToNight() {
  const addStop = useStore((s) => s.addStop);
  const { toast, ask } = useUI();
  return useCallback(
    (placeId: string) => {
      const place = placeById(placeId);
      if (!place) return;
      const r = addStop(placeId);
      if (r === "added") toast({ title: "Added to your night", body: place.name, tone: "ember", action: { label: "View plan", to: "/planner" } });
      else if (r === "exists") toast({ title: "Already in your night", body: place.name, tone: "neutral", action: { label: "View plan", to: "/planner" } });
      else if (r === "conflict") {
        const current = cityById(useStore.getState().night.cityId)?.name;
        const next = cityById(place.cityId)?.name;
        ask({
          title: `Start a new night in ${next}?`,
          body: `Your current plan is in ${current}. Starting a new night will replace it. Save it first from the planner if you want to keep it.`,
          confirmLabel: `Start in ${next}`,
          onConfirm: () => {
            addStop(placeId, { force: true });
            toast({ title: `New night in ${next}`, body: `${place.name} is your first stop`, tone: "ember", action: { label: "View plan", to: "/planner" } });
          },
        });
      }
    },
    [addStop, toast, ask],
  );
}

export function useToggleFavorite() {
  const toggle = useStore((s) => s.toggleFavorite);
  const toast = useUI((s) => s.toast);
  return useCallback(
    (placeId: string) => {
      const place = placeById(placeId);
      const on = toggle(placeId);
      useSocial.getState().logDiscover(placeId, on);
      toast(on
        ? { title: "Saved to your collection", body: place?.name, tone: "volt", action: { label: "Open saved", to: "/saved" } }
        : { title: "Removed from saved", body: place?.name, tone: "neutral" });
    },
    [toggle, toast],
  );
}
