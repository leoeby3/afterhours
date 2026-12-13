import type { UserStats } from "@/models";
import { ACHIEVEMENTS } from "@/lib/achievements";
import { cn } from "@/lib/utils";

export function BadgeGrid({ earned, stats, compact }: { earned: string[]; stats?: UserStats; compact?: boolean }) {
  return (
    <div className={cn("grid gap-3", compact ? "grid-cols-3 sm:grid-cols-5" : "grid-cols-1")}>
      {ACHIEVEMENTS.filter((a) => !compact || earned.includes(a.id)).map((a) => {
        const has = earned.includes(a.id);
        const p = stats ? a.progress(stats) : has ? 1 : 0;
        if (compact) {
          return (
            <div key={a.id} title={a.description} className="flex flex-col items-center gap-1.5 rounded-2xl p-3 text-center" style={{ background: a.color + "14" }}>
              <span className="text-2xl">{a.emoji}</span>
              <span className="text-[11px] font-medium leading-tight text-white">{a.name}</span>
            </div>
          );
        }
        return (
          <div key={a.id} className={cn("flex items-center gap-3", !has && "opacity-70")}>
            <span className={cn("grid h-11 w-11 shrink-0 place-items-center rounded-full text-xl", !has && "grayscale")} style={{ background: a.color + (has ? "30" : "12"), boxShadow: has ? `0 0 0 1.5px ${a.color}` : undefined }}>{a.emoji}</span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2"><span className="text-sm font-medium text-white">{a.name}</span><span className="text-[11px] text-night-400">{has ? "Unlocked" : a.goal}</span></div>
              <div className="text-xs text-night-400">{a.description}</div>
              {!has && <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-white/[0.06]"><div className="h-full rounded-full" style={{ width: `${p * 100}%`, background: a.color }} /></div>}
            </div>
          </div>
        );
      })}
    </div>
  );
}
