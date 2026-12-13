import { useEffect, useMemo } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import L from "leaflet";
import { MapContainer, Marker, Polyline, TileLayer, Tooltip, useMap, useMapEvents } from "react-leaflet";
import type { CategoryId, Place } from "@/types";
import { CATEGORIES, categoryMeta } from "@/data/categories";

const iconSvg: Record<CategoryId, string> = Object.fromEntries(
  CATEGORIES.map((c) => [c.id, renderToStaticMarkup(<c.icon strokeWidth={2.4} />)]),
) as Record<CategoryId, string>;

const iconCache = new Map<string, L.DivIcon>();
function pinIcon(cat: CategoryId, state: "active" | "dim" | "normal", label?: number) {
  const key = `${cat}-${state}-${label ?? ""}`;
  let icon = iconCache.get(key);
  if (!icon) {
    const color = categoryMeta(cat).color;
    const inner = label != null ? `<span style="transform:rotate(45deg);font:700 13px 'Inter Tight Variable',sans-serif;color:#0b0a10">${label}</span>` : iconSvg[cat];
    icon = L.divIcon({
      className: `ah-pin ${state === "active" ? "is-active" : state === "dim" ? "is-dim" : ""}`,
      html: `<div style="--c:${color};position:relative"><span class="pulse"></span><div class="pin">${inner}</div></div>`,
      iconSize: [34, 34],
      iconAnchor: [17, 41],
    });
    iconCache.set(key, icon);
  }
  return icon;
}

function Controller({ center, zoom, viewKey, active, fitPlaces }: { center: [number, number]; zoom: number; viewKey: string; active?: Place | null; fitPlaces?: Place[] }) {
  const map = useMap();
  useEffect(() => {
    if (fitPlaces && fitPlaces.length > 1) {
      map.flyToBounds(L.latLngBounds(fitPlaces.map((p) => p.coords)), { padding: [60, 60], duration: 1.1, maxZoom: 15 });
    } else {
      map.flyTo(fitPlaces?.[0]?.coords ?? center, fitPlaces?.length === 1 ? 15 : zoom, { duration: 1.2 });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [viewKey]);
  useEffect(() => {
    if (active) map.flyTo(active.coords, Math.max(map.getZoom(), 14), { duration: 0.8 });
  }, [active, map]);
  useEffect(() => {
    const t = setTimeout(() => map.invalidateSize(), 250);
    return () => clearTimeout(t);
  }, [map]);
  return null;
}

function ClickAway({ onClick }: { onClick: () => void }) {
  useMapEvents({ click: onClick });
  return null;
}

export function MapView({
  places, activeId, onSelect, center, zoom, viewKey, className, numbered, fit, scrollWheel = true, dimOthers, route,
}: {
  route?: boolean;
  places: Place[];
  activeId?: string | null;
  onSelect?: (id: string | null) => void;
  center: [number, number];
  zoom: number;
  viewKey: string;
  className?: string;
  numbered?: boolean;
  fit?: boolean;
  scrollWheel?: boolean;
  dimOthers?: boolean;
}) {
  const active = useMemo(() => places.find((p) => p.id === activeId) ?? null, [places, activeId]);
  return (
    <MapContainer center={center} zoom={zoom} zoomControl={false} scrollWheelZoom={scrollWheel} className={className} attributionControl>
      <TileLayer
        url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/">CARTO</a>'
        subdomains="abcd"
        maxZoom={19}
      />
      <ZoomControl />
      <Controller center={center} zoom={zoom} viewKey={viewKey} active={active} fitPlaces={fit ? places : undefined} />
      {onSelect && <ClickAway onClick={() => onSelect(null)} />}
      {route && places.length > 1 && (
        <>
          <Polyline positions={places.map((p) => p.coords)} pathOptions={{ color: "#a259ff", weight: 10, opacity: 0.18 }} />
          <Polyline positions={places.map((p) => p.coords)} pathOptions={{ color: "#ffa860", weight: 2.5, opacity: 0.95, dashArray: "6 8" }} />
        </>
      )}
      {places.map((p, i) => (
        <Marker
          key={p.id}
          position={p.coords}
          icon={pinIcon(p.category, p.id === activeId ? "active" : dimOthers && activeId ? "dim" : "normal", numbered ? i + 1 : undefined)}
          zIndexOffset={p.id === activeId ? 1000 : 0}
          eventHandlers={{ click: () => onSelect?.(p.id) }}
          keyboard
          title={p.name}
        >
          <Tooltip direction="top" offset={[0, -40]} opacity={1} className="!rounded-lg !border-0 !bg-night-900 !px-2.5 !py-1 !text-xs !font-medium !text-white !shadow-xl before:!hidden">
            {p.name}
          </Tooltip>
        </Marker>
      ))}
    </MapContainer>
  );
}

function ZoomControl() {
  const map = useMap();
  useEffect(() => {
    const c = L.control.zoom({ position: "bottomright" });
    c.addTo(map);
    return () => { c.remove(); };
  }, [map]);
  return null;
}
