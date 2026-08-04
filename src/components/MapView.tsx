import { useEffect } from "react";
import {
  MapContainer,
  Marker,
  Popup,
  TileLayer,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import type { Organization } from "../types";

interface MapViewProps {
  organizations: Organization[];
  center: { lat: number; lng: number };
  selectedId?: string;
  onSelect?: (org: Organization) => void;
  className?: string;
}

const defaultIcon = L.icon({
  iconUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

function RecenterMap({
  center,
}: {
  center: { lat: number; lng: number };
}) {
  const map = useMap();

  useEffect(() => {
    map.setView([center.lat, center.lng], 12);
  }, [center, map]);

  return null;
}

export function MapView({
  organizations,
  center,
  selectedId,
  onSelect,
  className = "",
}: MapViewProps) {
  return (
    <div className={`h-full w-full ${className}`}>
      <MapContainer
        center={[center.lat, center.lng]}
        zoom={12}
        scrollWheelZoom
        className="h-full w-full"
      >
        <RecenterMap center={center} />

        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {organizations.map((org) => (
          <Marker
            key={org.id}
            position={[org.lat, org.lng]}
            icon={defaultIcon}
            eventHandlers={{
              click: () => onSelect?.(org),
            }}
            opacity={selectedId && selectedId !== org.id ? 0.65 : 1}
          >
            <Popup>
              <div>
                <strong>{org.name}</strong>
                <p style={{ margin: "6px 0" }}>{org.address}</p>
                <p style={{ margin: 0 }}>
                  {org.specialties.join(", ")}
                </p>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}