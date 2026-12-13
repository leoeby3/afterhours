import { Check, Star } from "lucide-react";
import type { EventItem } from "@/models";
import { useSocial } from "@/store/social";
import { cn } from "@/lib/utils";

export function DateBlock({ date, color }: { date: string; color: string }) {
  const d = new Date(date + "T12:00");
  return (
    <div className="grid h-16 w-14 shrink-0 place-items-center rounded-2xl text-center leading-none" style={{ background: color + "1f", color }}>
      <div>
        <div className="text-[10px] font-semibold uppercase tracking-wider">{d.toLocaleDateString(undefined, { month: "short" })}</div>
        <div className="display mt-1 text-2xl">{d.getDate()}</div>
        <div className="mt-0.5 text-[9px] uppercase opacity-70">{d.toLocaleDateString(undefined, { weekday: "short" })}</div>
      </div>
    </div>
  );
}

export function RsvpButtons({ ev, size = "sm" }: { ev: EventItem; size?: "sm" | "md" }) {
  const r = useSocial((s) => s.rsvps[ev.id]);
  const rsvp = useSocial((s) => s.rsvp);
  const b = size === "sm" ? "btn-sm" : "btn-md";
  return (
    <div className="flex gap-2">
      <button aria-pressed={r === "going"} onClick={() => rsvp(ev.id, r === "going" ? null : "going")} className={cn("btn flex-1", b, r === "going" ? "btn-ember" : "btn-ghost")}>
        <Check className="h-4 w-4" />{r === "going" ? "Going" : "I'm going"}
      </button>
      <button aria-pressed={r === "interested"} onClick={() => rsvp(ev.id, r === "interested" ? null : "interested")} className={cn("btn flex-1", b, r === "interested" ? "btn-volt" : "btn-ghost")}>
        <Star className={cn("h-4 w-4", r === "interested" && "fill-current")} />Interested
      </button>
    </div>
  );
}

