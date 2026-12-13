import { lazy, Suspense } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { Shell } from "@/components/Shell";
import { PageLoader } from "@/components/ui";
import Home from "@/pages/Home";

const Cities = lazy(() => import("@/pages/Cities"));
const CityPage = lazy(() => import("@/pages/CityPage"));
const MapPage = lazy(() => import("@/pages/MapPage"));
const Discover = lazy(() => import("@/pages/Discover"));
const PlaceDetail = lazy(() => import("@/pages/PlaceDetail"));
const Planner = lazy(() => import("@/pages/Planner"));
const Surprise = lazy(() => import("@/pages/Surprise"));
const Saved = lazy(() => import("@/pages/Saved"));
const SocialMap = lazy(() => import("@/pages/SocialMap"));
const Friends = lazy(() => import("@/pages/Friends"));
const Feed = lazy(() => import("@/pages/Feed"));
const Leaderboards = lazy(() => import("@/pages/Leaderboards"));
const Events = lazy(() => import("@/pages/Events"));
const EventDetail = lazy(() => import("@/pages/EventDetail"));
const Profile = lazy(() => import("@/pages/Profile"));
const GroupPlans = lazy(() => import("@/pages/GroupPlans"));
const GroupPlan = lazy(() => import("@/pages/GroupPlan"));
const NotFound = lazy(() => import("@/pages/NotFound"));

export default function App() {
  const location = useLocation();
  return (
    <Shell>
      <Suspense fallback={<PageLoader />}>
        <AnimatePresence mode="wait" initial={false}>
          <Routes location={location} key={location.pathname}>
            <Route path="/" element={<Home />} />
            <Route path="/cities" element={<Cities />} />
            <Route path="/city/:cityId" element={<CityPage />} />
            <Route path="/map" element={<MapPage />} />
            <Route path="/discover" element={<Discover />} />
            <Route path="/place/:placeId" element={<PlaceDetail />} />
            <Route path="/planner" element={<Planner />} />
            <Route path="/surprise" element={<Surprise />} />
            <Route path="/saved" element={<Saved />} />
            <Route path="/social-map" element={<SocialMap />} />
            <Route path="/friends" element={<Friends />} />
            <Route path="/feed" element={<Feed />} />
            <Route path="/leaderboards" element={<Leaderboards />} />
            <Route path="/events" element={<Events />} />
            <Route path="/event/:eventId" element={<EventDetail />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/u/:userId" element={<Profile />} />
            <Route path="/planner/groups" element={<GroupPlans />} />
            <Route path="/planner/group/:planId" element={<GroupPlan />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AnimatePresence>
      </Suspense>
    </Shell>
  );
}
