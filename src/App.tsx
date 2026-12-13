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
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AnimatePresence>
      </Suspense>
    </Shell>
  );
}
