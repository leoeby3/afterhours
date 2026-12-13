import { useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  CalendarClock, Check, Clock, Heart, MapPin, MessageCircle, MoreHorizontal, Radio, Send, Star, Trash2, UserCheck, UserMinus, UserPlus, X,
} from "lucide-react";
import type { ActivityItem, UserId, UserProfile } from "@/models";
import { ME, useSocial, userById } from "@/store/social";
import { useUI } from "@/store/useStore";
import { DEMO_STATUS } from "@/data/demo/users";
import { placeById } from "@/data/places";
import { cityById } from "@/data/cities";
import { events } from "@/services/events";
import { achievementById } from "@/lib/achievements";
import { placeImages } from "@/lib/images";
import { cn, dayLabel, formatTime, timeAgo } from "@/lib/utils";
import { DemoBadge, SmartImage, placeColor } from "./ui";

/* ── Avatar ── */
export function Avatar({ user, size = 40, ring, className }: { user?: UserProfile; size?: number; ring?: string; className?: string }) {
  const initials = (user?.name ?? "?").split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();
  const [a, b] = user?.avatarHue ?? ["#3a3550", "#1d1a2a"];
  return (
    <span
      className={cn("relative inline-grid shrink-0 place-items-center overflow-hidden rounded-full font-semibold text-white", className)}
      style={{ width: size, height: size, fontSize: size * 0.36, background: `linear-gradient(135deg, ${a}, ${b})`, boxShadow: ring ? `0 0 0 2px #0b0a10, 0 0 0 4px ${ring}` : undefined }}
      aria-hidden={!user}
    >
      {user?.avatarUrl ? <img src={user.avatarUrl} alt="" className="h-full w-full object-cover" /> : <span style={{ textShadow: "0 1px 6px rgba(0,0,0,.35)" }}>{initials}</span>}
    </span>
  );
}

export function AvatarStack({ ids, size = 26, max = 4, className }: { ids: UserId[]; size?: number; max?: number; className?: string }) {
  const shown = ids.slice(0, max);
  return (
    <span className={cn("flex items-center", className)}>
      {shown.map((id, i) => (
        <span key={id} style={{ marginLeft: i ? -size * 0.3 : 0 }} className="rounded-full ring-2 ring-night-900">
          <Avatar user={userById(id)} size={size} />
        </span>
      ))}
      {ids.length > max && (
        <span style={{ marginLeft: -size * 0.3, width: size, height: size }} className="grid place-items-center rounded-full bg-night-700 text-[10px] font-semibold text-night-100 ring-2 ring-night-900">
          +{ids.length - max}
        </span>
      )}
    </span>
  );
}

/* ── Modal sheet (bottom sheet on mobile, centered on desktop) ── */
export function Sheet({ open, onClose, title, children, wide, side }: { open: boolean; onClose: () => void; title?: string; children: ReactNode; wide?: boolean; side?: boolean }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);
  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div className={cn("fixed inset-0 z-[80] flex items-end justify-center sm:items-center sm:p-4", side && "lg:items-stretch lg:justify-end lg:p-0")} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
          <motion.div
            role="dialog" aria-modal="true" aria-label={title}
            initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 30, opacity: 0 }}
            transition={{ type: "spring", stiffness: 380, damping: 34 }}
            className={cn(
              "glass-strong relative max-h-[88vh] w-full overflow-y-auto rounded-t-3xl p-6 shadow-2xl sm:rounded-3xl",
              wide ? "sm:max-w-2xl" : "sm:max-w-md",
              side && "lg:max-h-none lg:max-w-md lg:rounded-none lg:rounded-l-3xl",
            )}
          >
            <div className="mb-4 flex items-start justify-between gap-4">
              {title ? <h3 className="display text-2xl text-white">{title}</h3> : <span />}
              <button onClick={onClose} aria-label="Close" className="-mr-2 -mt-1 grid h-9 w-9 shrink-0 place-items-center rounded-full text-night-300 hover:bg-white/10 hover:text-white"><X className="h-5 w-5" /></button>
            </div>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

/* ── Friendship button with every state ── */
export function FriendButton({ userId, size = "sm", className }: { userId: UserId; size?: "sm" | "md"; className?: string }) {
  const s = useSocial();
  const { ask, toast } = useUI();
  const u = userById(userId);
  const btn = size === "sm" ? "btn-sm" : "btn-md";
  if (userId === ME) return <Link to="/profile?edit=1" className={cn("btn btn-ghost", btn, className)}>Edit profile</Link>;
  if (s.friends.includes(userId)) {
    return (
      <button
        className={cn("btn btn-ghost group", btn, className)}
        onClick={() => ask({ title: `Remove ${u?.name}?`, body: "They'll be removed from your friends and any friend groups. You can add them again later.", confirmLabel: "Remove friend", onConfirm: () => { s.removeFriend(userId); toast({ title: "Friend removed", body: u?.name, tone: "neutral" }); } })}
      >
        <UserCheck className="h-4 w-4 text-neon-lime group-hover:hidden" /><UserMinus className="hidden h-4 w-4 text-neon-pink group-hover:block" />
        <span className="group-hover:hidden">Friends</span><span className="hidden group-hover:inline">Remove</span>
      </button>
    );
  }
  if (s.requestsIn.some((r) => r.userId === userId)) {
    return (
      <span className={cn("inline-flex gap-2", className)}>
        <button className={cn("btn btn-volt", btn)} onClick={() => { s.acceptRequest(userId); toast({ title: "You're now friends", body: u?.name, tone: "volt" }); }}><Check className="h-4 w-4" /> Accept</button>
        <button className={cn("btn btn-ghost", btn)} onClick={() => { s.declineRequest(userId); toast({ title: "Request declined", body: u?.name, tone: "neutral" }); }}>Decline</button>
      </span>
    );
  }
  if (s.requestsOut.some((r) => r.userId === userId)) {
    return (
      <span className={cn("inline-flex flex-wrap items-center gap-2", className)}>
        <button className={cn("btn btn-ghost", btn)} onClick={() => { s.cancelRequest(userId); toast({ title: "Request cancelled", tone: "neutral" }); }} title="Cancel request">
          <Clock className="h-4 w-4" /> Requested
        </button>
        <button
          className="rounded-full border border-dashed border-white/20 px-3 py-1.5 text-[11px] text-night-300 hover:border-white/40 hover:text-white"
          title="Demo accounts can't respond, so you can simulate their acceptance."
          onClick={() => { s.simulateAccept(userId); toast({ title: "Simulated: request accepted", body: `${u?.name} (demo account)`, tone: "volt" }); }}
        >
          Simulate accept (demo)
        </button>
      </span>
    );
  }
  return (
    <button className={cn("btn btn-primary", btn, className)} onClick={() => { s.sendRequest(userId); toast({ title: "Friend request sent", body: `${u?.name} · pending`, tone: "neutral" }); }}>
      <UserPlus className="h-4 w-4" /> Add friend
    </button>
  );
}

/* ── One-line user row ── */
export function UserRow({ user, right, sub, onClick }: { user: UserProfile; right?: ReactNode; sub?: ReactNode; onClick?: () => void }) {
  const body = (
    <>
      <Avatar user={user} size={44} />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="truncate text-sm font-medium text-white">{user.name}</span>
          {user.isDemo && <DemoBadge />}
        </div>
        <div className="truncate text-xs text-night-400">{sub ?? <>@{user.username}{user.university ? ` · ${user.university}` : ""}</>}</div>
      </div>
    </>
  );
  return (
    <div className="flex items-center gap-3 rounded-2xl p-2 transition hover:bg-white/[0.03]">
      {onClick ? <button onClick={onClick} className="flex min-w-0 flex-1 items-center gap-3 text-left">{body}</button> : <Link to={user.id === ME ? "/profile" : `/u/${user.id}`} className="flex min-w-0 flex-1 items-center gap-3">{body}</Link>}
      {right}
    </div>
  );
}

/* ── Friend status line (sample data) ── */
export function friendStatusLine(id: UserId): { kind: "live" | "plan" | "none"; text: string } {
  const st = DEMO_STATUS[id];
  if (st?.live) return { kind: "live", text: `At ${st.live.label} · ${st.live.minutesAgo}m ago` };
  const next = st?.plans[0];
  if (next) return { kind: "plan", text: `${dayLabel(next.dayOffset)} · ${placeById(next.placeId)?.name}` };
  return { kind: "none", text: "No shared plans" };
}

/* ── Profile preview (used by Social Map and lists) ── */
export function ProfilePreview({ userId, onClose }: { userId: UserId | null; onClose: () => void }) {
  const friends = useSocial((s) => s.friends);
  const u = userId ? userById(userId) : undefined;
  const st = userId ? DEMO_STATUS[userId] : undefined;
  const isFriend = !!userId && friends.includes(userId);
  return (
    <Sheet open={!!u} onClose={onClose} side>
      {u && (
        <div>
          <div className="flex items-center gap-4">
            <Avatar user={u} size={72} ring={u.avatarHue[0]} />
            <div className="min-w-0">
              <div className="flex items-center gap-2"><h3 className="display truncate text-2xl text-white">{u.name}</h3></div>
              <div className="text-sm text-night-400">@{u.username}</div>
              <div className="mt-1 flex flex-wrap gap-1.5">{u.isDemo && <DemoBadge label="Demo account" />}</div>
            </div>
          </div>
          {u.bio && <p className="mt-4 text-sm leading-relaxed text-night-200">{u.bio}</p>}
          <div className="mt-3 text-xs text-night-400">{[u.university, u.hometown].filter(Boolean).join(" · ")}</div>

          {isFriend && st ? (
            <div className="mt-5 space-y-2">
              {st.live && (
                <div className="flex items-start gap-3 rounded-2xl border border-neon-lime/25 bg-neon-lime/[0.06] p-3">
                  <Radio className="mt-0.5 h-4 w-4 text-neon-lime" />
                  <div className="text-sm"><div className="text-white">Sharing location: {st.live.label}</div><div className="text-xs text-night-400">Sample location · venue-level only · {st.live.minutesAgo}m ago</div></div>
                </div>
              )}
              {st.plans.map((p) => (
                <Link key={p.placeId} to={`/place/${p.placeId}`} onClick={onClose} className="flex items-start gap-3 rounded-2xl border border-ember/25 bg-ember/[0.06] p-3 hover:border-ember/50">
                  <CalendarClock className="mt-0.5 h-4 w-4 text-ember" />
                  <div className="text-sm"><div className="text-white">Planned: {placeById(p.placeId)?.name}</div><div className="text-xs text-night-400">{dayLabel(p.dayOffset)} · {formatTime(p.time)} · {cityById(placeById(p.placeId)?.cityId)?.name}</div></div>
                </Link>
              ))}
              {st.interested.length > 0 && (
                <div className="rounded-2xl border border-white/10 p-3">
                  <div className="mb-2 flex items-center gap-2 text-xs uppercase tracking-widest text-night-400"><Star className="h-3.5 w-3.5 text-neon-cyan" /> Interested in</div>
                  <div className="flex flex-wrap gap-1.5">
                    {st.interested.map((pid) => <Link key={pid} onClick={onClose} to={`/place/${pid}`} className="chip h-7 px-2.5 text-xs">{placeById(pid)?.name}</Link>)}
                  </div>
                </div>
              )}
            </div>
          ) : !isFriend && userId !== ME ? (
            <p className="mt-5 rounded-2xl border border-white/10 p-3 text-xs text-night-400">Plans and locations are only visible to friends.</p>
          ) : null}

          <div className="mt-5 flex flex-wrap gap-1.5">
            {u.favoriteCities.map((c) => <Link key={c} to={`/city/${c}`} onClick={onClose} className="chip h-8 text-xs"><MapPin className="h-3 w-3" />{cityById(c)?.name}</Link>)}
          </div>
          <div className="mt-6 flex flex-wrap gap-2">
            <Link to={userId === ME ? "/profile" : `/u/${userId}`} onClick={onClose} className="btn btn-md btn-ghost">View profile</Link>
            {userId && <FriendButton userId={userId} size="md" />}
          </div>
        </div>
      )}
    </Sheet>
  );
}

/* ── Activity card ── */
function describe(item: ActivityItem): ReactNode {
  const place = placeById(item.placeId);
  const city = cityById(item.cityId);
  switch (item.type) {
    case "plan": return <>made a plan{place ? <> starting at <b className="text-white">{place.name}</b></> : city ? <> in <b className="text-white">{city.name}</b></> : null}</>;
    case "discover": return <>saved <b className="text-white">{place?.name}</b></>;
    case "visit": return <>explored <b className="text-white">{place?.name}</b></>;
    case "checkin": return <>checked in at <b className="text-white">{place?.name}</b></>;
    case "event": return <>is going to <b className="text-white">{events.get(item.eventId ?? "")?.title ?? "an event"}</b></>;
    case "city": return <>visited a new city: <b className="text-white">{city?.name}</b></>;
    case "achievement": return <>unlocked <b className="text-white">{achievementById(item.achievementId ?? "")?.name}</b></>;
  }
}

export function ActivityCard({ item, onUser }: { item: ActivityItem; onUser?: (id: UserId) => void }) {
  const s = useSocial();
  const { ask } = useUI();
  const u = userById(item.userId);
  const [open, setOpen] = useState(item.comments.length > 0 && item.comments.length <= 2);
  const [text, setText] = useState("");
  const [menu, setMenu] = useState(false);
  const liked = item.likes.includes(ME);
  const place = placeById(item.placeId);
  const ev = item.eventId ? events.get(item.eventId) : undefined;
  const ach = item.achievementId ? achievementById(item.achievementId) : undefined;
  const city = cityById(item.cityId);
  const sample = item.id.startsWith("seed-");
  const likeNames = item.likes.map((l) => (l === ME ? "You" : userById(l)?.name.split(" ")[0])).filter(Boolean) as string[];

  const userEl = onUser
    ? <button onClick={() => onUser(item.userId)} className="font-medium text-white hover:underline">{item.userId === ME ? "You" : u?.name}</button>
    : <Link to={item.userId === ME ? "/profile" : `/u/${item.userId}`} className="font-medium text-white hover:underline">{item.userId === ME ? "You" : u?.name}</Link>;

  return (
    <motion.article layout initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="glass rounded-3xl p-4 sm:p-5">
      <header className="flex items-start gap-3">
        {onUser ? <button onClick={() => onUser(item.userId)} aria-label={`Open ${u?.name}`}><Avatar user={u} size={42} /></button> : <Link to={item.userId === ME ? "/profile" : `/u/${item.userId}`}><Avatar user={u} size={42} /></Link>}
        <div className="min-w-0 flex-1 text-sm leading-snug text-night-300">
          {userEl} {describe(item)}
          <div className="mt-1 flex items-center gap-2 text-xs text-night-500">
            {timeAgo(item.at)}{city && <> · {city.name}</>}{sample && <DemoBadge label="Sample post" />}
          </div>
        </div>
        {item.userId === ME && (
          <div className="relative">
            <button aria-label="Post options" onClick={() => setMenu(!menu)} className="grid h-8 w-8 place-items-center rounded-full text-night-400 hover:bg-white/10 hover:text-white"><MoreHorizontal className="h-4 w-4" /></button>
            {menu && (
              <div className="glass-strong absolute right-0 top-9 z-10 w-40 rounded-xl p-1">
                <button className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-neon-pink hover:bg-white/5" onClick={() => { setMenu(false); ask({ title: "Delete this post?", body: "It will be removed from your activity. Points you earned stay.", confirmLabel: "Delete", onConfirm: () => s.deletePost(item.id) }); }}>
                  <Trash2 className="h-4 w-4" /> Delete post
                </button>
              </div>
            )}
          </div>
        )}
      </header>

      {item.text && <p className="mt-3 text-[15px] leading-relaxed text-night-100">{item.text}</p>}

      {place && item.type !== "event" && (
        <Link to={`/place/${place.id}`} className="group mt-3 flex items-center gap-3 overflow-hidden rounded-2xl border border-white/[0.07] bg-white/[0.02] p-2 pr-4 hover:border-white/20">
          <SmartImage srcs={placeImages(place, 240)} alt="" label={place.name} color={placeColor(place)} className="h-16 w-20 shrink-0 rounded-xl" imgClassName="transition duration-500 group-hover:scale-105" />
          <div className="min-w-0"><div className="truncate text-sm font-medium text-white">{place.name}</div><div className="truncate text-xs text-night-400">{place.kind} · {place.neighborhood}, {cityById(place.cityId)?.name}</div></div>
        </Link>
      )}
      {ev && (
        <Link to={`/event/${ev.id}`} className="mt-3 flex items-center gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-3 hover:border-white/20">
          <div className="grid h-14 w-14 shrink-0 place-items-center rounded-xl bg-ember/15 text-center leading-none text-ember">
            <div><div className="text-[10px] uppercase">{new Date(ev.date + "T12:00").toLocaleDateString(undefined, { month: "short" })}</div><div className="display text-xl">{Number(ev.date.slice(8))}</div></div>
          </div>
          <div className="min-w-0"><div className="truncate text-sm font-medium text-white">{ev.title}</div><div className="truncate text-xs text-night-400">{ev.venue} · {formatTime(ev.time)} · Sample event</div></div>
        </Link>
      )}
      {ach && (
        <div className="mt-3 flex items-center gap-3 rounded-2xl border p-3" style={{ borderColor: ach.color + "44", background: ach.color + "12" }}>
          <span className="grid h-12 w-12 place-items-center rounded-full text-2xl" style={{ background: ach.color + "22" }}>{ach.emoji}</span>
          <div><div className="text-sm font-semibold text-white">{ach.name}</div><div className="text-xs text-night-300">{ach.description}</div></div>
        </div>
      )}

      <footer className="mt-3 flex items-center gap-1 text-sm">
        <button onClick={() => s.toggleLike(item.id)} aria-pressed={liked} className={cn("inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 transition", liked ? "text-neon-pink" : "text-night-300 hover:bg-white/5 hover:text-white")}>
          <motion.span key={String(liked)} initial={{ scale: 0.6 }} animate={{ scale: 1 }}><Heart className={cn("h-4 w-4", liked && "fill-current")} /></motion.span>
          {item.likes.length || ""}
          <span className="sr-only">{liked ? "Unlike" : "Like"}</span>
        </button>
        <button onClick={() => setOpen(!open)} className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-night-300 hover:bg-white/5 hover:text-white">
          <MessageCircle className="h-4 w-4" />{item.comments.length || ""}<span className="sr-only">Comments</span>
        </button>
        {likeNames.length > 0 && <span className="ml-auto truncate text-xs text-night-500">Liked by {likeNames.slice(0, 2).join(", ")}{likeNames.length > 2 ? ` +${likeNames.length - 2}` : ""}</span>}
      </footer>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
            <div className="mt-2 space-y-3 border-t border-white/[0.06] pt-3">
              {item.comments.map((c) => {
                const cu = userById(c.userId);
                return (
                  <div key={c.id} className="group flex items-start gap-2.5">
                    <Avatar user={cu} size={28} />
                    <div className="min-w-0 flex-1 rounded-2xl bg-white/[0.04] px-3 py-2 text-sm">
                      <span className="font-medium text-white">{c.userId === ME ? "You" : cu?.name}</span> <span className="text-night-200">{c.text}</span>
                      <div className="text-[11px] text-night-500">{timeAgo(c.at)}</div>
                    </div>
                    {c.userId === ME && <button aria-label="Delete comment" onClick={() => s.deleteComment(item.id, c.id)} className="mt-2 text-night-500 opacity-0 transition hover:text-neon-pink group-hover:opacity-100 focus:opacity-100"><Trash2 className="h-3.5 w-3.5" /></button>}
                  </div>
                );
              })}
              <form onSubmit={(e) => { e.preventDefault(); s.addComment(item.id, text); setText(""); }} className="flex items-center gap-2">
                <Avatar user={s.me} size={28} />
                <input value={text} onChange={(e) => setText(e.target.value)} maxLength={280} placeholder="Add a comment…" aria-label="Add a comment" className="input h-9 flex-1 rounded-full" />
                <button disabled={!text.trim()} aria-label="Post comment" className="grid h-9 w-9 place-items-center rounded-full bg-volt text-white disabled:opacity-30"><Send className="h-4 w-4" /></button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.article>
  );
}

/** Small note used wherever demo/social data is shown. */
export function DemoNote({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("flex items-start gap-2.5 rounded-2xl border border-white/[0.08] bg-white/[0.02] p-3 text-xs leading-relaxed text-night-400", className)}>
      <span className="mt-px font-mono text-[9px] uppercase tracking-widest text-night-300">Demo</span>
      <span>{children}</span>
    </div>
  );
}
