/**
 * Defines reference map locations and utility functions used by the
 * Safety Map page to calculate nearby safe and caution zones.
 */
export const fallbackLocation = { lat: 27.7172, lng: 85.324 };

export const safeZones = [
  { id: "hospital-1", name: "City Hospital", label: "City Hospital", lat: 27.7098, lng: 85.3227, category: "hospital", type: "safe" },
  { id: "hospital-2", name: "Metro Hospital", label: "Metro Hospital", lat: 27.7134, lng: 85.3254, category: "hospital", type: "safe" },
  { id: "police-1", name: "Police Post", label: "Police Post", lat: 27.7172, lng: 85.324, category: "police", type: "safe" },
  { id: "police-2", name: "District Police Office", label: "District Police Office", lat: 27.7196, lng: 85.3218, category: "police", type: "safe" },
];

export const unsafeZones = [
  { id: "unsafe-1", name: "Reported incident", label: "Reported incident", lat: 27.715, lng: 85.32, category: "incident", type: "unsafe" },
  { id: "unsafe-2", name: "Dimly lit street", label: "Dimly lit street", lat: 27.7128, lng: 85.3185, category: "warning", type: "unsafe" },
];

const toRadians = (value) => (value * Math.PI) / 180;

/**
 * Calculates the approximate distance between two geographic points.
 */
export const getDistanceKm = (a, b) => {
  const earthRadiusKm = 6371;
  const dLat = toRadians(b.lat - a.lat);
  const dLng = toRadians(b.lng - a.lng);
  const lat1 = toRadians(a.lat);
  const lat2 = toRadians(b.lat);

  const haversine =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;

  return 2 * earthRadiusKm * Math.asin(Math.sqrt(haversine));
};

/**
 * Returns the provided zones ordered by proximity to the origin point.
 */
export const sortZonesByDistance = (origin, zones) =>
  zones
    .map((zone) => ({
      ...zone,
      distanceKm: getDistanceKm(origin, { lat: zone.lat, lng: zone.lng }),
    }))
    .sort((a, b) => a.distanceKm - b.distanceKm);
