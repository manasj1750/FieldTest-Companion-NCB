import type { GeoLocation } from "../../types/testRecord";

// Realistic fallback checkpoint location (Narcotics Control Bureau HQ / Field Station, New Delhi)
const DEFAULT_FALLBACK_LOCATION: GeoLocation = {
  latitude: 28.5916,
  longitude: 77.2291,
  accuracy: 14.5,
  address: "NCB Field Sector 4, Lodhi Road, New Delhi",
  isSimulated: true,
};

/**
 * Captures device GPS coordinates at the moment of test creation.
 * Does NOT perform background or continuous tracking.
 */
export async function captureCurrentLocation(): Promise<{
  location: GeoLocation;
  error?: string;
}> {
  if (!navigator.geolocation) {
    return {
      location: DEFAULT_FALLBACK_LOCATION,
      error: "Geolocation API not supported by browser. Using demo field coordinates.",
    };
  }

  return new Promise((resolve) => {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          location: {
            latitude: Number(position.coords.latitude.toFixed(6)),
            longitude: Number(position.coords.longitude.toFixed(6)),
            accuracy: Math.round(position.coords.accuracy),
            address: "Field Coordinates (Live GPS Fix)",
            isSimulated: false,
          },
        });
      },
      (err) => {
        console.warn("GPS capture failed or denied:", err.message);
        resolve({
          location: {
            ...DEFAULT_FALLBACK_LOCATION,
            address: "Field Operations Sector (Simulated Fallback)",
          },
          error: "GPS permission unavailable or timed out. Demo field coordinates assigned.",
        });
      },
      {
        timeout: 8000,
        enableHighAccuracy: true,
        maximumAge: 60000,
      }
    );
  });
}
