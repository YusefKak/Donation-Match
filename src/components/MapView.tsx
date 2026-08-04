import { useEffect, useRef } from "react";
import { MapPin } from "lucide-react";
import { useGoogleMaps } from "../lib/useGoogleMaps";
import type { Organization } from "../types";

interface MapViewProps {
  organizations: Organization[];
  center: { lat: number; lng: number };
  selectedId?: string;
  onSelect?: (org: Organization) => void;
  className?: string;
  interactiveFallback?: boolean;
}

export function MapView({
  organizations,
  center,
  selectedId,
  onSelect,
  className = "",
  interactiveFallback = true,
}: MapViewProps) {
  const status = useGoogleMaps();
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<google.maps.Map | null>(null);
  const markersRef = useRef<google.maps.Marker[]>([]);

  useEffect(() => {
    if (status !== "ready" || !containerRef.current) return;

    if (!mapRef.current) {
      mapRef.current = new google.maps.Map(containerRef.current, {
        center,
        zoom: 11,
        disableDefaultUI: true,
        zoomControl: true,
        styles: [
          { featureType: "poi", elementType: "labels", stylers: [{ visibility: "off" }] },
        ],
      });
    } else {
      mapRef.current.setCenter(center);
    }

    markersRef.current.forEach((m) => m.setMap(null));
    markersRef.current = organizations.map((org) => {
      const isSelected = org.id === selectedId;
      const marker = new google.maps.Marker({
        position: { lat: org.lat, lng: org.lng },
        map: mapRef.current!,
        title: org.name,
        icon: {
          path: google.maps.SymbolPath.CIRCLE,
          scale: isSelected ? 10 : 7,
          fillColor: isSelected ? "#12b886" : "#3667e0",
          fillOpacity: 1,
          strokeColor: "#ffffff",
          strokeWeight: 2,
        },
      });
      marker.addListener("click", () => onSelect?.(org));
      return marker;
    });
  }, [status, organizations, center, selectedId, onSelect]);

  if (status === "ready") {
    return <div ref={containerRef} className={`h-full w-full ${className}`} />;
  }

  return (
    <FallbackMap
      organizations={organizations}
      center={center}
      selectedId={selectedId}
      onSelect={interactiveFallback ? onSelect : undefined}
      className={className}
    />
  );
}

function FallbackMap({
  organizations,
  center,
  selectedId,
  onSelect,
  className = "",
}: Omit<MapViewProps, "interactiveFallback">) {
  const points = [center, ...organizations.map((o) => ({ lat: o.lat, lng: o.lng }))];
  const lats = points.map((p) => p.lat);
  const lngs = points.map((p) => p.lng);
  const pad = 0.03;
  const minLat = Math.min(...lats) - pad;
  const maxLat = Math.max(...lats) + pad;
  const minLng = Math.min(...lngs) - pad;
  const maxLng = Math.max(...lngs) + pad;

  const toXY = (lat: number, lng: number) => ({
    x: ((lng - minLng) / (maxLng - minLng)) * 100,
    y: (1 - (lat - minLat) / (maxLat - minLat)) * 100,
  });

  const centerXY = toXY(center.lat, center.lng);

  return (
    <div
      className={`relative h-full w-full overflow-hidden bg-gradient-to-br from-[var(--color-blue-50)] to-[var(--color-paper-2)] bg-grid dark:from-[#111a2e] dark:to-[#0b1220] ${className}`}
    >
      <div
        className="absolute h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-[var(--color-ink)] shadow-lg dark:border-[var(--color-ink-2)]"
        style={{ left: `${centerXY.x}%`, top: `${centerXY.y}%` }}
        title="Your location"
      />
      {organizations.map((org) => {
        const { x, y } = toXY(org.lat, org.lng);
        const isSelected = org.id === selectedId;
        return (
          <button
            key={org.id}
            onClick={() => onSelect?.(org)}
            style={{ left: `${x}%`, top: `${y}%` }}
            className={`focus-ring absolute -translate-x-1/2 -translate-y-full transition-transform hover:-translate-y-[110%] ${
              isSelected ? "z-20 scale-110" : "z-10"
            } ${onSelect ? "cursor-pointer" : "cursor-default"}`}
            aria-label={org.name}
          >
            <MapPin
              size={isSelected ? 30 : 24}
              className={isSelected ? "text-[var(--color-green-500)] drop-shadow-lg" : "text-[var(--color-blue-500)] drop-shadow"}
              fill="currentColor"
              strokeWidth={1}
              stroke="white"
            />
          </button>
        );
      })}
      <div className="absolute bottom-3 left-3 rounded-full bg-white/80 px-3 py-1 text-[11px] font-medium text-slate-500 backdrop-blur dark:bg-black/40 dark:text-slate-300">
        Map preview · add a Google Maps API key for a live map
      </div>
    </div>
  );
}
