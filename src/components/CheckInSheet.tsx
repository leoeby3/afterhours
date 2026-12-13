import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { useSocial } from "@/store/social";
import { PLACES, placeById } from "@/data/places";
import { cityById } from "@/data/cities";
import { Sheet } from "./social";

export function CheckInSheet({ open, onClose, placeId }: { open: boolean; onClose: () => void; placeId?: string }) {
  const checkIn = useSocial((s) => s.checkIn);
  const [q, setQ] = useState("");
  const [picked, setPicked] = useState<string | null>(placeId ?? null);
  const [text, setText] = useState("");
  const matches = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return [];
    return PLACES.filter((p) => `${p.name} ${cityById(p.cityId)?.name} ${p.neighborhood}`.toLowerCase().includes(t)).slice(0, 6);
  }, [q]);
  const place = placeById(picked ?? placeId);
  const close = () => { setQ(""); setText(""); setPicked(placeId ?? null); onClose(); };
  return (
    <Sheet open={open} onClose={close} title="Check in">
      <p className="-mt-2 mb-4 text-xs text-night-400">Check-ins are voluntary and post to your feed. Only the venue name is shared, never your location.</p>
      {place ? (
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 p-3">
          <div className="min-w-0"><div className="truncate text-sm font-medium text-white">{place.name}</div><div className="text-xs text-night-400">{place.neighborhood}, {cityById(place.cityId)?.name}</div></div>
          {!placeId && <button className="text-xs text-night-300 underline hover:text-white" onClick={() => setPicked(null)}>Change</button>}
        </div>
      ) : (
        <>
          <div className="relative">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-night-400" />
            <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Where are you?" aria-label="Search a place to check in" className="input pl-11" />
          </div>
          <ul className="mt-2 space-y-1">
            {matches.map((p) => (
              <li key={p.id}><button onClick={() => setPicked(p.id)} className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm hover:bg-white/5"><span className="text-white">{p.name}</span><span className="text-xs text-night-400">{cityById(p.cityId)?.name}</span></button></li>
            ))}
          </ul>
        </>
      )}
      <textarea value={text} onChange={(e) => setText(e.target.value)} maxLength={280} rows={3} placeholder="Say something (optional)" aria-label="Check-in note" className="input mt-4 h-auto py-3" />
      <div className="mt-5 flex justify-end gap-3">
        <button className="btn btn-md btn-ghost" onClick={close}>Cancel</button>
        <button className="btn btn-md btn-ember" disabled={!place} onClick={() => { if (place) { checkIn(place.id, text); close(); } }}>Post check-in</button>
      </div>
    </Sheet>
  );
}
