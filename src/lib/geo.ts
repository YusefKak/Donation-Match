// Small offline ZIP -> coordinates table covering the demo service area.
// In production this would call a geocoding API; kept local so search works
// with zero network dependencies for the hackathon demo.
const ZIP_TABLE: Record<string, { lat: number; lng: number; label: string }> = {
  "94538": { lat: 37.5485, lng: -121.9886, label: "Fremont, CA" },
  "94536": { lat: 37.5652, lng: -122.0083, label: "Fremont, CA" },
  "94555": { lat: 37.5389, lng: -122.0575, label: "Fremont, CA" },
  "94587": { lat: 37.5934, lng: -122.0439, label: "Union City, CA" },
  "94544": { lat: 37.6688, lng: -122.0808, label: "Hayward, CA" },
  "94541": { lat: 37.6455, lng: -122.0796, label: "Hayward, CA" },
  "94560": { lat: 37.5297, lng: -122.0402, label: "Newark, CA" },
  "94501": { lat: 37.7652, lng: -122.2416, label: "Alameda, CA" },
  "94608": { lat: 37.8271, lng: -122.2913, label: "Oakland, CA" },
  "94612": { lat: 37.8044, lng: -122.2712, label: "Oakland, CA" },
  "94103": { lat: 37.7726, lng: -122.4099, label: "San Francisco, CA" },
  "95112": { lat: 37.3496, lng: -121.9026, label: "San Jose, CA" },
};

const DEFAULT_CENTER = { lat: 37.5483, lng: -121.989, label: "Fremont, CA" };

export function lookupZip(zip: string): { lat: number; lng: number; label: string } {
  const trimmed = zip.trim();
  return ZIP_TABLE[trimmed] ?? DEFAULT_CENTER;
}

/** Haversine distance in miles between two lat/lng points. */
export function distanceMiles(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number }
): number {
  const R = 3958.8;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const lat1 = (a.lat * Math.PI) / 180;
  const lat2 = (b.lat * Math.PI) / 180;

  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
  return R * c;
}

export function getCurrentPosition(): Promise<{ lat: number; lng: number; label: string }> {
  return new Promise((resolve, reject) => {
    if (!("geolocation" in navigator)) {
      reject(new Error("Geolocation isn't supported in this browser."));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) =>
        resolve({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          label: "Current location",
        }),
      (err) => reject(err),
      { timeout: 8000 }
    );
  });
}

export interface MapLocation {
  lat: number;
  lng: number;
  label: string;
}

interface NominatimResult {
  lat: string;
  lon: string;
  display_name: string;
}

export async function geocodeZip(zip: string): Promise<MapLocation> {
  const params = new URLSearchParams({
    postalcode: zip,
    country: "United States",
    countrycodes: "us",
    format: "json",
    limit: "1",
  });

  const response = await fetch(
    `https://nominatim.openstreetmap.org/search?${params.toString()}`,
    {
      headers: {
        Accept: "application/json",
      },
    }
  );

  if (!response.ok) {
    throw new Error("Could not search that ZIP code.");
  }

  const results = (await response.json()) as NominatimResult[];

  if (results.length === 0) {
    throw new Error("ZIP code not found.");
  }

  return {
    lat: Number(results[0].lat),
    lng: Number(results[0].lon),
    label: results[0].display_name,
  };
}