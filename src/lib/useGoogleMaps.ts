import { useEffect, useState } from "react";

const API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
let loadingPromise: Promise<void> | null = null;

function loadScript(): Promise<void> {
  if (loadingPromise) return loadingPromise;

  loadingPromise = new Promise((resolve, reject) => {
    if (window.google?.maps) {
      resolve();
      return;
    }
    const script = document.createElement("script");
    script.src = `https://maps.googleapis.com/maps/api/js?key=${API_KEY}&libraries=marker&v=weekly`;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Failed to load Google Maps script"));
    document.head.appendChild(script);
  });

  return loadingPromise;
}

/** Returns 'idle' | 'loading' | 'ready' | 'unavailable'. */
export function useGoogleMaps() {
  const [status, setStatus] = useState<"idle" | "loading" | "ready" | "unavailable">(
    API_KEY ? "loading" : "unavailable"
  );

  useEffect(() => {
    if (!API_KEY) {
      setStatus("unavailable");
      return;
    }
    loadScript()
      .then(() => setStatus("ready"))
      .catch(() => setStatus("unavailable"));
  }, []);

  return status;
}

declare global {
  interface Window {
    google?: typeof google;
  }
}
