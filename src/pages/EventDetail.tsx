import { useParams, Link } from "react-router-dom";
import { ArrowLeft, CalendarDays, Clock, Copy, MapPin, Ticket } from "lucide-react";
import { useSocial, userById } from "@/store/social";
import { useUI } from "@/store/useStore";
import { placeById } from "@/data/places";
import { cityById } from "@/data/cities";
import { eventCategory, events } from "@/services/events";
import { useAddToNight } from "@/lib/actions";
import { MapView } from "@/components/MapView";
import { Avatar, DemoNote } from "@/components/social";
import { DateBlock, RsvpButtons } from "@/components/events";
import { Container, DemoBadge, EmptyState, Page } from "@/components/ui";
import { formatTime } from "@/lib/utils";

export default function EventDetail() {
  const { eventId } = useParams();
  const ev = events.get(eventId ?? "");
  const friends = useSocial((s) => s.friends);
  const myRsvp = useSocial((s) => (ev ? s.rsvps[ev.id] : undefined));
  const toast = useUI((u) => u.toast);
  const addToNight = useAddToNight();
  if (!ev) return <Page><Container className="pt-36"><EmptyState icon={<CalendarDays className="h-6 w-6" />} title="Event not found" body="It may have been removed."><Link to="/events" className="btn btn-md btn-ghost">All events</Link></EmptyState></Container></Page>;
  const meta = eventCategory(ev.category);
  const city = cityById(ev.cityId)!;
  const place = placeById(ev.placeId);
  const going = ev.goingIds.filter((u) => friends.includes(u));
  const interested = ev.interestedIds.filter((u) => friends.includes(u));
  const others = ev.goingIds.length + ev.interestedIds.length - going.length - interested.length;
  const share = async () => {
    try { await navigator.clipboard.writeText(location.href); toast({ title: "Link copied", tone: "neutral" }); }
    catch { toast({ title: "Couldn't copy link", body: location.href, tone: "neutral" }); }
  };

  return (
    <Page>
      <Container className="pt-28 lg:pt-36">
        <Link to={`/events?city=${ev.cityId}`} className="inline-flex items-center gap-2 text-sm text-night-300 hover:text-white"><ArrowLeft className="h-4 w-4" /> Events in {city.name}</Link>
        <div className="mt-6 grid gap-10 lg:grid-cols-[1fr_380px]">
          <div>
            <div className="flex items-start gap-5">
              <DateBlock date={ev.date} color={meta.color} />
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs uppercase tracking-wider" style={{ color: meta.color }}>{meta.emoji} {meta.label} <DemoBadge label="Sample event" /></div>
                <h1 className="display mt-2 text-4xl leading-tight text-white sm:text-5xl">{ev.title}</h1>
              </div>
            </div>
            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-night-200">
              <span className="inline-flex items-center gap-2"><CalendarDays className="h-4 w-4 text-night-400" />{new Date(ev.date + "T12:00").toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}</span>
              <span className="inline-flex items-center gap-2"><Clock className="h-4 w-4 text-night-400" />{formatTime(ev.time)}</span>
              <span className="inline-flex items-center gap-2"><MapPin className="h-4 w-4 text-night-400" />{ev.venue}, {city.name}</span>
              <span className="inline-flex items-center gap-2"><Ticket className="h-4 w-4 text-night-400" />{ev.price ? `About $${ev.price}` : "Free"}</span>
            </div>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-night-200">{ev.description}</p>
            <div className="mt-4 flex flex-wrap gap-2">{ev.tags.map((t) => <span key={t} className="chip h-8 text-xs">{t}</span>)}</div>
            <DemoNote className="mt-8 max-w-2xl">This is a sample event invented for the demo, not a confirmed real listing. Don't plan around it. Real listings would come from an events provider.</DemoNote>
            {place && (
              <div className="mt-8 h-72 overflow-hidden rounded-3xl border border-white/10">
                <MapView places={[place]} center={place.coords} zoom={15} viewKey={place.id} className="h-full w-full" scrollWheel={false} />
              </div>
            )}
          </div>
          <aside className="space-y-4 lg:sticky lg:top-28 lg:self-start">
            <div className="glass rounded-3xl p-5">
              <div className="eyebrow mb-3">Your RSVP</div>
              <RsvpButtons ev={ev} size="md" />
              <p className="mt-3 text-xs text-night-400">{myRsvp === "going" ? "You earned points for going. RSVPs are saved on this device only." : "“Going” earns 25 points. RSVPs are saved on this device only."}</p>
              <div className="mt-4 flex gap-2">
                {place && <button onClick={() => addToNight(place.id)} className="btn btn-sm btn-ghost flex-1">Add venue to night</button>}
                <button onClick={share} className="btn btn-sm btn-ghost" aria-label="Copy link"><Copy className="h-4 w-4" /></button>
              </div>
              {place && <Link to={`/place/${place.id}`} className="mt-3 block text-center text-xs text-night-300 hover:text-white">About {place.name} →</Link>}
            </div>
            <div className="glass rounded-3xl p-5">
              <div className="eyebrow mb-3">Friends</div>
              {going.length + interested.length === 0 && <p className="text-sm text-night-400">None of your friends have RSVP'd yet.</p>}
              <ul className="space-y-2">
                {[...going.map((u) => [u, "Going"] as const), ...interested.map((u) => [u, "Interested"] as const)].map(([u, l]) => (
                  <li key={u}><Link to={`/u/${u}`} className="flex items-center gap-3 rounded-xl p-1 hover:bg-white/5"><Avatar user={userById(u)} size={32} /><span className="flex-1 text-sm text-white">{userById(u)?.name}</span><span className={l === "Going" ? "text-xs text-ember" : "text-xs text-neon-cyan"}>{l}</span></Link></li>
                ))}
              </ul>
              {others > 0 && <p className="mt-3 text-xs text-night-500">+{others} other demo accounts</p>}
            </div>
          </aside>
        </div>
      </Container>
    </Page>
  );
}
