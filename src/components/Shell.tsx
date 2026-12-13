import { useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  Bookmark, Building2, CalendarDays, ChevronDown, Compass, Dices, Heart, Map as MapIcon, Menu, MoonStar, Newspaper, Radar, Search, Sparkles, Trophy, User, Users, UsersRound, X,
} from "lucide-react";
import { Container, Logo } from "./ui";
import { Avatar } from "./social";
import { useStore, useUI } from "@/store/useStore";
import { useSocial } from "@/store/social";
import { CITIES } from "@/data/cities";
import { cn } from "@/lib/utils";

const NAV = [
  { to: "/", label: "Explore", end: true },
  { to: "/social-map", label: "Social Map" },
  { to: "/friends", label: "Friends" },
  { to: "/feed", label: "Feed" },
  { to: "/leaderboards", label: "Leaderboards" },
  { to: "/events", label: "Events" },
  { to: "/planner", label: "Night Planner" },
];

/** Every section, used by the "More" menu and the mobile menu. */
const ALL = [
  { to: "/", label: "Explore", icon: Compass, end: true },
  { to: "/social-map", label: "Social Map", icon: Radar },
  { to: "/friends", label: "Friends", icon: Users },
  { to: "/feed", label: "Activity feed", icon: Newspaper },
  { to: "/leaderboards", label: "Leaderboards", icon: Trophy },
  { to: "/events", label: "Events", icon: CalendarDays },
  { to: "/planner", label: "Night planner", icon: MoonStar },
  { to: "/planner/groups", label: "Group plans", icon: UsersRound },
  { to: "/cities", label: "Cities", icon: Building2 },
  { to: "/discover", label: "Discover", icon: Search },
  { to: "/map", label: "Venue map", icon: MapIcon },
  { to: "/surprise", label: "Surprise me", icon: Dices },
  { to: "/saved", label: "Saved", icon: Bookmark },
  { to: "/profile", label: "Profile", icon: User },
];
const MORE = ALL.filter((a) => ["/planner/groups", "/cities", "/discover", "/map", "/surprise", "/saved"].includes(a.to));

export function Shell({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior }); }, [pathname]);
  const isMap = pathname === "/map" || pathname === "/social-map";
  return (
    <div className="grain relative min-h-screen bg-night-900">
      <TopNav />
      {children}
      {!isMap && <Footer />}
      <MobileTabBar />
      <Toaster />
      <ConfirmDialog />
    </div>
  );
}

function TopNav() {
  const { pathname } = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);
  const favCount = useStore((s) => s.favorites.length);
  const stopCount = useStore((s) => s.night.stops.length);
  const requests = useSocial((s) => s.requestsIn.length);
  const me = useSocial((s) => s.me);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => setMenu(false), [pathname]);
  const overHero = !scrolled && (pathname === "/" || pathname.startsWith("/city/") || pathname.startsWith("/place/"));
  const badge = (to: string) => (to === "/planner" ? stopCount : to === "/friends" ? requests : 0);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-500",
        overHero ? "bg-gradient-to-b from-black/60 to-transparent" : "border-b border-white/[0.06] bg-night-900/75 backdrop-blur-2xl",
      )}
    >
      <div className="mx-auto flex h-16 w-full max-w-[1440px] items-center justify-between gap-4 px-5 sm:px-8 lg:h-[72px] lg:px-6 xl:px-10">
        <Link to="/" aria-label="AFTERHOURS home" className="shrink-0"><Logo /></Link>

        <nav className="hidden items-center lg:flex" aria-label="Primary">
          {NAV.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.end ?? n.to === "/planner"}
              className={({ isActive }) => cn("relative whitespace-nowrap rounded-full px-2.5 py-2 text-[13px] transition-colors xl:px-3.5 xl:text-sm", isActive ? "text-white" : "text-night-300 hover:text-white")}
            >
              {({ isActive }) => (
                <>
                  {isActive && <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-full bg-white/[0.08]" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
                  <span className="relative">{n.label}</span>
                  {badge(n.to) > 0 && (
                    <span className={cn("relative ml-1.5 rounded-full px-1.5 py-px text-[10px] font-semibold", n.to === "/friends" ? "bg-neon-pink text-white" : "bg-ember text-night-950")}>{badge(n.to)}</span>
                  )}
                </>
              )}
            </NavLink>
          ))}
          <MoreMenu />
        </nav>

        <div className="flex items-center gap-1">
          <Link to="/discover?focus=1" aria-label="Search places" className="grid h-10 w-10 place-items-center rounded-full text-night-200 transition hover:bg-white/[0.08] hover:text-white">
            <Search className="h-[18px] w-[18px]" />
          </Link>
          <Link to="/saved" aria-label={`Saved places (${favCount})`} className="relative grid h-10 w-10 place-items-center rounded-full text-night-200 transition hover:bg-white/[0.08] hover:text-white">
            <Heart className="h-[18px] w-[18px]" />
            <AnimatePresence>
              {favCount > 0 && (
                <motion.span
                  key={favCount}
                  initial={{ scale: 0.3 }} animate={{ scale: 1 }} exit={{ scale: 0 }}
                  className="absolute right-1 top-1 grid h-4 min-w-4 place-items-center rounded-full bg-neon-pink px-1 text-[10px] font-semibold text-white"
                >
                  {favCount}
                </motion.span>
              )}
            </AnimatePresence>
          </Link>
          <Link to="/profile" aria-label="Your profile" className="ml-1 hidden rounded-full transition hover:opacity-90 lg:block"><Avatar user={me} size={34} /></Link>
          <button onClick={() => setMenu(true)} aria-label="Open menu" className="relative grid h-10 w-10 place-items-center rounded-full text-night-200 hover:bg-white/[0.08] hover:text-white lg:hidden">
            <Menu className="h-5 w-5" />
            {requests > 0 && <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-neon-pink" />}
          </button>
        </div>
      </div>
      <MobileMenu open={menu} onClose={() => setMenu(false)} badge={badge} />
    </header>
  );
}

function MoreMenu() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);
  const active = MORE.some((m) => pathname === m.to);
  return (
    <div className="relative" onMouseLeave={() => setOpen(false)}>
      <button aria-expanded={open} aria-haspopup="menu" onClick={() => setOpen(!open)} className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-2 text-[13px] transition-colors xl:px-3.5 xl:text-sm", active || open ? "text-white" : "text-night-300 hover:text-white")}>
        More <ChevronDown className={cn("h-3.5 w-3.5 transition", open && "rotate-180")} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div role="menu" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} className="absolute right-0 top-full w-56 pt-2">
            <div className="glass-strong rounded-2xl p-1.5 shadow-2xl">
              {MORE.map((m) => (
                <Link role="menuitem" key={m.to} to={m.to} className={cn("flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition", pathname === m.to ? "bg-white/[0.08] text-white" : "text-night-200 hover:bg-white/[0.05] hover:text-white")}>
                  <m.icon className="h-4 w-4 text-night-400" />{m.label}
                </Link>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function MobileMenu({ open, onClose, badge }: { open: boolean; onClose: () => void; badge: (to: string) => number }) {
  const me = useSocial((s) => s.me);
  const { pathname } = useLocation();
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [open, onClose]);
  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[70] lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
          <motion.nav aria-label="All sections" initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "spring", stiffness: 380, damping: 38 }}
            className="absolute inset-y-0 right-0 flex w-[86%] max-w-sm flex-col overflow-y-auto border-l border-white/10 bg-night-900 p-5">
            <div className="flex items-center justify-between">
              <Link to="/profile" className="flex items-center gap-3"><Avatar user={me} size={40} /><div><div className="text-sm font-medium text-white">{me.name}</div><div className="text-xs text-night-400">View profile</div></div></Link>
              <button onClick={onClose} aria-label="Close menu" className="grid h-10 w-10 place-items-center rounded-full text-night-300 hover:bg-white/10"><X className="h-5 w-5" /></button>
            </div>
            <ul className="mt-6 grid grid-cols-2 gap-2">
              {ALL.filter((a) => a.to !== "/profile").map((a) => {
                const on = a.end ? pathname === a.to : pathname === a.to;
                return (
                  <li key={a.to}>
                    <Link to={a.to} className={cn("relative flex h-20 flex-col justify-between rounded-2xl border p-3 text-sm transition", on ? "border-volt/50 bg-volt/10 text-white" : "border-white/[0.07] bg-white/[0.02] text-night-200")}>
                      <a.icon className="h-5 w-5 text-night-300" />{a.label}
                      {badge(a.to) > 0 && <span className="absolute right-3 top-3 rounded-full bg-neon-pink px-1.5 text-[10px] font-semibold text-white">{badge(a.to)}</span>}
                    </Link>
                  </li>
                );
              })}
            </ul>
            <p className="mt-auto pt-6 text-[11px] leading-relaxed text-night-500">Preview build. Friends, sample locations and events are demo data stored on this device.</p>
          </motion.nav>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

function MobileTabBar() {
  const stopCount = useStore((s) => s.night.stops.length);
  const me = useSocial((s) => s.me);
  const items = [
    { to: "/", label: "Explore", icon: Compass, end: true },
    { to: "/social-map", label: "Social", icon: Radar },
    { to: "/planner", label: "Night", icon: MoonStar, center: true, badge: stopCount, end: true },
    { to: "/feed", label: "Feed", icon: Newspaper },
    { to: "/profile", label: "Me", icon: User, avatar: true },
  ];
  return (
    <nav aria-label="Mobile" className="fixed inset-x-0 bottom-0 z-50 border-t border-white/[0.07] bg-night-900/85 pb-[env(safe-area-inset-bottom)] backdrop-blur-2xl lg:hidden">
      <div className="mx-auto grid h-16 max-w-md grid-cols-5">
        {items.map((it) => (
          <NavLink key={it.to} to={it.to} end={it.end} aria-label={it.label} className={({ isActive }) => cn("relative flex flex-col items-center justify-center gap-1 text-[10px] font-medium tracking-wide", isActive ? "text-white" : "text-night-400")}>
            {({ isActive }) =>
              it.center ? (
                <span className="relative -mt-7 grid h-14 w-14 place-items-center rounded-full text-night-950 shadow-ember ring-4 ring-night-900" style={{ background: "linear-gradient(130deg,#ffa860,#ff7a1a 50%,#ff3d8b)" }}>
                  <it.icon className="h-6 w-6" />
                  {!!it.badge && <span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-white px-1 text-[10px] font-bold text-night-950">{it.badge}</span>}
                </span>
              ) : (
                <>
                  <span className="relative">
                    {it.avatar ? <Avatar user={me} size={22} className={cn(isActive && "ring-2 ring-volt-soft")} /> : <it.icon className={cn("h-5 w-5", isActive && "text-volt-soft")} />}
                  </span>
                  {it.label}
                  {isActive && <motion.span layoutId="tab-dot" className="absolute top-0 h-0.5 w-8 rounded-full bg-gradient-to-r from-volt to-ember" />}
                </>
              )
            }
          </NavLink>
        ))}
      </div>
    </nav>
  );
}

function Footer() {
  return (
    <footer className="relative mt-24 overflow-hidden border-t border-white/[0.06] pb-28 pt-16 lg:pb-12">
      <div className="pointer-events-none absolute -bottom-40 left-1/2 h-80 w-[900px] -translate-x-1/2 rounded-full bg-volt/10 blur-[120px]" />
      <Container className="relative">
        <div className="grid gap-12 sm:grid-cols-2 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Logo />
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-night-300">
              The city after dark, curated. Find the room, build the night, and let us handle the next stop.
            </p>
          </div>
          <FooterCol title="Cities" links={[...CITIES.filter((c) => ["new-york", "miami", "los-angeles", "austin", "nashville", "state-college"].includes(c.id)).map((c) => ({ to: `/city/${c.id}`, label: c.name })), { to: "/cities", label: `All ${CITIES.length} cities →` }]} />
          <FooterCol title="Explore" links={[{ to: "/discover", label: "Discover" }, { to: "/map", label: "Venue map" }, { to: "/events", label: "Events" }, { to: "/surprise", label: "Surprise me" }]} />
          <FooterCol title="Social" links={[{ to: "/social-map", label: "Social map" }, { to: "/friends", label: "Friends" }, { to: "/feed", label: "Activity feed" }, { to: "/leaderboards", label: "Leaderboards" }, { to: "/planner/groups", label: "Group plans" }]} />
        </div>
        <div className="display mt-16 select-none text-[18vw] italic leading-[0.8] tracking-tightest text-white/[0.04] lg:text-[13rem]">afterhours</div>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] pt-6 text-xs text-night-400">
          <span>© {new Date().getFullYear()} AFTERHOURS. Demo build: venues marked “Demo”, user accounts, locations and events are sample data.</span>
          <span className="flex items-center gap-1.5"><Sparkles className="h-3.5 w-3.5 text-volt-soft" /> Drink responsibly. Get home safe.</span>
        </div>
      </Container>
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: { to: string; label: string }[] }) {
  return (
    <div>
      <div className="eyebrow mb-4">{title}</div>
      <ul className="space-y-2.5">
        {links.map((l) => (
          <li key={l.to}><Link to={l.to} className="text-sm text-night-200 transition hover:text-white">{l.label}</Link></li>
        ))}
      </ul>
    </div>
  );
}

function Toaster() {
  const { toasts, dismiss } = useUI();
  const navigate = useNavigate();
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-20 z-[90] flex flex-col items-center gap-2 px-4 lg:bottom-6 lg:items-end lg:px-8" aria-live="polite">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            layout
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 420, damping: 30 }}
            className="glass-strong pointer-events-auto flex w-full max-w-sm items-center gap-3 rounded-2xl p-3 pl-4 shadow-2xl"
          >
            <span className={cn("h-8 w-1 shrink-0 rounded-full", t.tone === "ember" ? "bg-ember" : t.tone === "volt" ? "bg-neon-pink" : "bg-night-400")} />
            <div className="min-w-0 flex-1">
              <div className="text-sm font-medium text-white">{t.title}</div>
              {t.body && <div className="truncate text-xs text-night-300">{t.body}</div>}
            </div>
            {t.action && (
              <button onClick={() => { navigate(t.action!.to); dismiss(t.id); }} className="btn btn-sm btn-ghost h-8 px-3 text-xs">{t.action.label}</button>
            )}
            <button onClick={() => dismiss(t.id)} aria-label="Dismiss" className="grid h-8 w-8 place-items-center rounded-full text-night-400 hover:text-white"><X className="h-4 w-4" /></button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

function ConfirmDialog() {
  const { confirm, closeConfirm } = useUI();
  useEffect(() => {
    if (!confirm) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeConfirm();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [confirm, closeConfirm]);
  return (
    <AnimatePresence>
      {confirm && (
        <motion.div className="fixed inset-0 z-[95] grid place-items-end p-4 sm:place-items-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={closeConfirm} />
          <motion.div
            role="dialog" aria-modal="true" aria-labelledby="confirm-title"
            initial={{ y: 30, opacity: 0, scale: 0.97 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: 20, opacity: 0 }}
            transition={{ type: "spring", stiffness: 380, damping: 32 }}
            className="glass-strong relative w-full max-w-md rounded-3xl p-7 shadow-2xl"
          >
            <h3 id="confirm-title" className="display text-2xl text-white">{confirm.title}</h3>
            <p className="mt-3 text-sm leading-relaxed text-night-300">{confirm.body}</p>
            <div className="mt-7 flex justify-end gap-3">
              <button className="btn btn-md btn-ghost" onClick={closeConfirm}>Cancel</button>
              <button autoFocus className="btn btn-md btn-ember" onClick={() => { confirm.onConfirm(); closeConfirm(); }}>{confirm.confirmLabel}</button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
