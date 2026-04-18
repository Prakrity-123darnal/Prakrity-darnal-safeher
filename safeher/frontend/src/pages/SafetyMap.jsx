import React, { useContext, useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { AuthContext } from "../context/AuthContext";
import api from "../services/api";
import { fallbackLocation, safeZones, sortZonesByDistance, unsafeZones } from "../utils/safetyZones";

const MOCK_SOS = [{ latitude: 27.7172, longitude: 85.324, label: "Active SOS Alert", type: "sos", category: "emergency" }];
const MOCK_UNSAFE = unsafeZones.map((zone) => ({
  latitude: zone.lat,
  longitude: zone.lng,
  label: zone.label,
  type: zone.type,
  category: zone.category,
}));
const MOCK_HELP = safeZones.map((zone) => ({
  latitude: zone.lat,
  longitude: zone.lng,
  label: zone.label,
  type: zone.type,
  category: zone.category,
}));

export default function SafetyMap() {
  const { token } = useContext(AuthContext);
  const [position, setPosition] = useState([fallbackLocation.lat, fallbackLocation.lng]);
  const [geoStatus, setGeoStatus] = useState("Using live location");
  const [sosMarkers, setSosMarkers] = useState([]);
  const [unsafeMarkers, setUnsafeMarkers] = useState([]);
  const [helpSpots, setHelpSpots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!navigator.geolocation) {
      setGeoStatus("Geolocation is not supported in this browser.");
      return undefined;
    }

    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        setPosition([pos.coords.latitude, pos.coords.longitude]);
        setGeoStatus("Using live location");
      },
      () => {
        setGeoStatus("Location permission denied. Showing default location.");
      },
      { enableHighAccuracy: true, maximumAge: 8000, timeout: 12000 }
    );

    return () => navigator.geolocation.clearWatch(watchId);
  }, []);

  useEffect(() => {
    let cancelled = false;
    const headers = token ? { headers: { Authorization: `Bearer ${token}` } } : {};
    Promise.all([
      api.get("/api/map/active-sos", headers).then((r) => r.data).catch(() => MOCK_SOS),
      api.get("/api/map/unsafe-areas", headers).then((r) => r.data).catch(() => MOCK_UNSAFE),
      api.get("/api/map/help-spots", headers).then((r) => r.data).catch(() => MOCK_HELP),
    ]).then(([sos, unsafe, help]) => {
      if (!cancelled) {
        setSosMarkers(Array.isArray(sos) ? sos : MOCK_SOS);
        setUnsafeMarkers(Array.isArray(unsafe) ? unsafe : MOCK_UNSAFE);
        setHelpSpots(Array.isArray(help) ? help : MOCK_HELP);
      }
    }).catch(() => {
      if (!cancelled) {
        setSosMarkers(MOCK_SOS);
        setUnsafeMarkers(MOCK_UNSAFE);
        setHelpSpots(MOCK_HELP);
      }
    }).finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [token]);

  const allMarkers = [...sosMarkers, ...unsafeMarkers, ...helpSpots].filter((m) => typeof m.latitude === "number" && typeof m.longitude === "number");
  const [lat, lng] = position;
  const safeNearby = sortZonesByDistance({ lat, lng }, helpSpots.map((spot, index) => ({
    id: `safe-${index}`,
    name: spot.label,
    label: spot.label,
    lat: spot.latitude,
    lng: spot.longitude,
    category: spot.category || "safe",
    type: "safe",
  }))).slice(0, 4);
  const unsafeNearby = sortZonesByDistance({ lat, lng }, unsafeMarkers.map((spot, index) => ({
    id: `unsafe-${index}`,
    name: spot.label,
    label: spot.label,
    lat: spot.latitude,
    lng: spot.longitude,
    category: spot.category || "warning",
    type: "unsafe",
  }))).slice(0, 3);
  const delta = 0.01;
  const bbox = `${lng - delta}%2C${lat - delta}%2C${lng + delta}%2C${lat + delta}`;
  const embedUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat}%2C${lng}`;
  const recenter = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => setPosition([pos.coords.latitude, pos.coords.longitude]),
      () => setGeoStatus("Unable to fetch your current location.")
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-600 via-fuchsia-600 to-sky-500 text-slate-900 flex flex-col">
      <Navbar />
      <main className="w-[92vw] md:w-[70vw] max-w-6xl mx-auto px-4 sm:px-6 py-8 flex-1 flex items-center justify-center">
        <div className="rounded-3xl bg-white border border-slate-200/70 shadow-sm overflow-hidden md:min-w-[50vw] md:min-h-[50vh]">
          <div className="bg-gradient-to-r from-violet-600 to-fuchsia-500 p-6 text-white">
            <h1 className="text-2xl font-bold">Safety Map</h1>
            <p className="text-white/90 text-sm mt-1">Your location and nearby alerts and help spots.</p>
          </div>
          <div className="p-6">
            {loading ? (
              <div className="h-80 rounded-2xl bg-slate-100 flex items-center justify-center">Loading map...</div>
            ) : (
              <>
                <div className="rounded-2xl border border-slate-200 overflow-hidden">
                  <iframe
                    title="Live safety map"
                    src={embedUrl}
                    className="w-full h-80"
                    loading="lazy"
                  />
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm">
                  <p className="text-slate-600">
                    {geoStatus} • Your position: {lat.toFixed(4)}, {lng.toFixed(4)}
                  </p>
                  <button
                    type="button"
                    onClick={recenter}
                    className="px-3 py-1.5 rounded-lg bg-violet-600 text-white hover:opacity-90"
                  >
                    Recenter
                  </button>
                </div>
                <div className="mt-4 flex flex-wrap gap-2 text-sm">
                  <span className="px-3 py-1 rounded-full bg-rose-100 text-rose-700">🔴 SOS</span>
                  <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-700">🟠 Reported</span>
                  <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-700">🟢 Safe zones</span>
                </div>
                <div className="mt-6 grid gap-4 lg:grid-cols-2">
                  <section className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4">
                    <h3 className="font-semibold text-emerald-900">Safe zones near you</h3>
                    <p className="text-sm text-emerald-800 mt-1">Nearby hospitals and police locations are marked here as safe places.</p>
                    <div className="mt-3 space-y-3">
                      {safeNearby.map((zone) => (
                        <div key={zone.id} className="rounded-xl bg-white/80 border border-emerald-200 p-3">
                          <div className="flex items-center justify-between gap-3">
                            <p className="font-medium text-slate-800">{zone.label}</p>
                            <span className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
                              {zone.category}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 mt-1">
                            {zone.distanceKm.toFixed(2)} km away • {zone.lat.toFixed(4)}, {zone.lng.toFixed(4)}
                          </p>
                        </div>
                      ))}
                    </div>
                  </section>

                  <section className="rounded-2xl border border-amber-200 bg-amber-50/80 p-4">
                    <h3 className="font-semibold text-amber-900">Unsafe and caution zones</h3>
                    <p className="text-sm text-amber-800 mt-1">Reported unsafe areas stay separate so they are easy to distinguish from safe places.</p>
                    <div className="mt-3 space-y-3">
                      {unsafeNearby.map((zone) => (
                        <div key={zone.id} className="rounded-xl bg-white/80 border border-amber-200 p-3">
                          <div className="flex items-center justify-between gap-3">
                            <p className="font-medium text-slate-800">{zone.label}</p>
                            <span className="text-xs font-semibold uppercase tracking-wide text-amber-700">
                              {zone.category}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 mt-1">
                            {zone.distanceKm.toFixed(2)} km away • {zone.lat.toFixed(4)}, {zone.lng.toFixed(4)}
                          </p>
                        </div>
                      ))}
                    </div>
                  </section>
                </div>
                <div className="mt-6 space-y-3">
                  <h3 className="font-semibold text-slate-800">All tracked points</h3>
                  {allMarkers.map((m, i) => (
                    <div key={i} className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                      <div className="flex items-center justify-between gap-3">
                        <p className="font-medium text-slate-800">{m.label}</p>
                        <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                          {m.type || "tracked"}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500">{m.latitude?.toFixed(4)}, {m.longitude?.toFixed(4)}</p>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
