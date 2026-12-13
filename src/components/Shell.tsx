import { useEffect, useState, type ReactNode } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Compass, Dices, Heart, Map as MapIcon, MoonStar, Search, Sparkles, X } from "lucide-react";
import { Container, Logo } from "./ui";
import { useStore, useUI } from "@/store/useStore";
import { CITIES } from "@/data/cities";
import { cn } from "@/lib/utils";

const NAV = [
  { to: "/", label: "Explore", end: true },
  { to: "/cities", label: "Cities" },
  { to: "/map", label: "Map" },
  { to: "/discover", label: "Discover" },
  { to: "/planner", label: "Night Planner" },
];

export function Shell({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior }); }, [pathname]);
  const isMap = pathname === "/map";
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
  const favCount = useStore((s) => s.favorites.length);
  const stopCount = useStore((s) => s.night.stops.length);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  const overHero = !scrolled && (pathname === "/" || pathname.startsWith("/city/") || pathname.startsWith("/place/"));

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-500",
        overHero ? "bg-gradient-to-b from-black/60 to-transparent" : "border-b border-white/[0.06] bg-night-900/75 backdrop-blur-2xl",
      )}
    >
      <Container className="flex h-16 items-center justify-between gap-6 lg:h-[72px]">
        <Link to="/" aria-label="AFTERHOURS home" className="shrink-0"><Logo /></Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
          {NAV.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.end}
              className={({ isActive }) => cn("relative rounded-full px-4 py-2 text-sm transition-colors", isActive ? "text-white" : "text-night-300 hover:text-white")}
            >
              {({ isActive }) => (
                <>
                  {isActive && <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-full bg-white/[0.08]" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
                  <span className="relative">{n.label}</span>
                  {n.to === "/planner" && stopCount > 0 && (
                    <span className="relative ml-1.5 rounded-full bg-ember px-1.5 py-px text-[10px] font-semibold text-night-950">{stopCount}</span>
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2">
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
          <Link to="/surprise" className="btn btn-sm btn-ember ml-1 hidden sm:inline-flex">
            <Dices className="h-4 w-4" /> Surprise me
          </Link>
        </div>
      </Container>
    </header>
  );
}

function MobileTabBar() {
  const stopCount = useStore((s) => s.night.stops.length);
  const items = [
    { to: "/", label: "Explore", icon: Compass, end: true },
    { to: "/discover", label: "Discover", icon: Search },
    { to: "/surprise", label: "Surprise", icon: Dices, center: true },
    { to: "/map", label: "Map", icon: MapIcon },
    { to: "/planner", label: "Night", icon: MoonStar, badge: stopCount },
  ];
  return (
    <nav aria-label="Mobile" className="fixed inset-x-0 bottom-0 z-50 border-t border-white/[0.07] bg-night-900/85 pb-[env(safe-area-inset-bottom)] backdrop-blur-2xl lg:hidden">
      <div className="mx-auto grid h-16 max-w-md grid-cols-5">
        {items.map((it) => (
          <NavLink key={it.to} to={it.to} end={it.end} className={({ isActive }) => cn("relative flex flex-col items-center justify-center gap-1 text-[10px] font-medium tracking-wide", isActive ? "text-white" : "text-night-400")}>
            {({ isActive }) =>
              it.center ? (
                <span className="-mt-7 grid h-14 w-14 place-items-center rounded-full text-night-950 shadow-ember ring-4 ring-night-900" style={{ background: "linear-gradient(130deg,#ffa860,#ff7a1a 50%,#ff3d8b)" }}>
                  <it.icon className="h-6 w-6" />
                </span>
              ) : (
                <>
                  <span className="relative">
                    <it.icon className={cn("h-5 w-5", isActive && "text-volt-soft")} />
                    {!!it.badge && <span className="absolute -right-2 -top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-ember px-1 text-[9px] font-bold text-night-950">{it.badge}</span>}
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
        <div className="grid gap-12 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Logo />
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-night-300">
              The city after dark, curated. Find the room, build the night, and let us handle the next stop.
            </p>
          </div>
          <FooterCol title="Cities" links={CITIES.map((c) => ({ to: `/city/${c.id}`, label: c.name }))} />
          <FooterCol title="Explore" links={[{ to: "/discover", label: "Discover" }, { to: "/map", label: "Map" }, { to: "/surprise", label: "Surprise me" }]} />
          <FooterCol title="You" links={[{ to: "/planner", label: "Night planner" }, { to: "/saved", label: "Saved places" }, { to: "/saved?tab=nights", label: "Saved nights" }]} />
        </div>
        <div className="display mt-16 select-none text-[18vw] italic leading-[0.8] tracking-tightest text-white/[0.04] lg:text-[13rem]">afterhours</div>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] pt-6 text-xs text-night-400">
          <span>© {new Date().getFullYear()} AFTERHOURS. Venues are sample data for demonstration.</span>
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
