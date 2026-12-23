// backend/src/utils/geo.ts
// MediVault AI — Haversine Great-Circle Distance & Urban Nepal Travel ETA Utility

const EARTH_RADIUS_KM = 6371;

function toRadians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

/**
 * Computes great-circle distance in kilometers between two WGS84 coordinates
 * using the Haversine formula, rounded to 1 decimal place.
 */
export function haversineDistanceKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const dLat = toRadians(lat2 - lat1);
  const dLng = toRadians(lng2 - lng1);

  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);

  const a =
    sinLat * sinLat +
    Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) * sinLng * sinLng;

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const rawKm = EARTH_RADIUS_KM * c;
  return Math.round(rawKm * 10) / 10;
}

/**
 * Estimates realistic urban Nepal travel time (walk/scooter/auto-rickshaw) to hospital gate.
 */
export function estimateNepalTravelMinutes(distanceKm: number): number {
  if (distanceKm <= 0.3) return 3;
  return Math.max(4, Math.round(distanceKm * 4.2 + 2));
}
