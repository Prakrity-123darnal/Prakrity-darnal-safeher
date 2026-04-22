import React, { useContext, useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { AuthContext } from "../context/AuthContext";
import api from "../services/api";
import { closeSocketConnection, ensureSocketConnection } from "../services/socket";
import { fallbackLocation, sortZonesByDistance } from "../utils/safetyZones";

const getMarkerPosition = (marker, bounds) => {
  const width = bounds.maxLng - bounds.minLng || 1;
  const height = bounds.maxLat - bounds.minLat || 1;
  const left = ((marker.longitude - bounds.minLng) / width) * 100;
  const top = ((bounds.maxLat - marker.latitude) / height) * 100;

  return {
    left: `${Math.min(100, Math.max(0, left))}%`,
    top: `${Math.min(100, Math.max(0, top))}%`,
  };
};

const markerStyles = {
  live: "bg-sky-500 border-sky-100",
  sos: "bg-rose-500 border-rose-100",
  unsafe: "bg-amber-500 border-amber-100",
  safe: "bg-emerald-500 border-emerald-100",
};

export default function SafetyMap() {
  const { token, user } = useContext(AuthContext);
  const [position, setPosition] = useState([fallbackLocation.lat, fallbackLocation.lng]);
  const [geoStatus, setGeoStatus] = useState("Using live location");
  const [sosMarkers, setSosMarkers] = useState([]);
  const [unsafeMarkers, setUnsafeMarkers] = useState([]);
  const [helpSpots, setHelpSpots] = useState([]);
  const [liveMarkers, setLiveMarkers] = useState([]);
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
      api.get("/api/map/active-sos", headers).then((r) => r.data),
      api.get("/api/map/unsafe-areas", headers).then((r) => r.data),
      api.get("/api/map/help-spots", headers).then((r) => r.data),
    ]).then(([sos, unsafe, help]) => {
      if (!cancelled) {
        setSosMarkers(Array.isArray(sos) ? sos : []);
        setUnsafeMarkers(Array.isArray(unsafe) ? unsafe : []);
        setHelpSpots(Array.isArray(help) ? help : []);
      }
    }).catch(() => {
      if (!cancelled) {
        setError("Map data could not be loaded right now.");
        setSosMarkers([]);
        setUnsafeMarkers([]);
        setHelpSpots([]);
      }
    }).finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [token]);

  useEffect(() => {
    const socket = ensureSocketConnection();

    const handleReceiveLocation = (payload) => {
      const { userId, latitude, longitude, updatedAt } = payload || {};
      if (typeof latitude !== "number" || typeof longitude !== "number" || !userId) return;

      if (String(userId) === String(user?.id)) {
        setPosition([latitude, longitude]);
      }

      setLiveMarkers((prev) => {
        const nextMarker = {
          id: `live-${userId}`,
          userId,
          latitude,
          longitude,
          label: String(userId) === String(user?.id) ? "Your live shared location" : `Live shared location (${String(userId).slice(-4)})`,
          type: "live",
          category: "sharing",
          updatedAt,
        };

        return [
          nextMarker,
          ...prev.filter((marker) => String(marker.userId) !== String(userId)),
        ].slice(0, 20);
      });
    };

    socket.on("receiveLocation", handleReceiveLocation);

    return () => {
      socket.off("receiveLocation", handleReceiveLocation);
      closeSocketConnection();
    };
  }, [user?.id]);

  const allMarkers = [...liveMarkers, ...sosMarkers, ...unsafeMarkers, ...helpSpots].filter((m) => typeof m.latitude === "number" && typeof m.longitude === "number");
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
  const mapBounds = {
    minLng: lng - delta,
    maxLng: lng + delta,
    minLat: lat - delta,
    maxLat: lat + delta,
  };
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
            {error && <div className="mb-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">{error}</div>}
            {loading ? (
              <div className="h-80 rounded-2xl bg-slate-100 flex items-center justify-center">Loading map...</div>
            ) : (
              <>
                <div className="relative rounded-2xl border border-slate-200 overflow-hidden">
                  <iframe
                    title="Live safety map"
                    src={embedUrl}
                    className="w-full h-80"
                    loading="lazy"
                  />
                  <div className="pointer-events-none absolute inset-0">
                    {allMarkers.map((marker, index) => {
                      const position = getMarkerPosition(marker, mapBounds);
                      return (
                        <div
                          key={`${marker.type || "tracked"}-${marker.id || index}`}
                          className="absolute -translate-x-1/2 -translate-y-1/2"
                          style={position}
                        >
                          <div
                            className={`h-4 w-4 rounded-full border-2 shadow-md ${markerStyles[marker.type] || "bg-slate-500 border-slate-100"}`}
                            title={marker.label}
                          />
                        </div>
                      );
                    })}
                  </div>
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
                  <span className="px-3 py-1 rounded-full bg-sky-100 text-sky-700">🔵 Live sharing</span>
                  <span className="px-3 py-1 rounded-full bg-rose-100 text-rose-700">🔴 SOS</span>
                  <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-700">🟠 Reported</span>
                  <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-700">🟢 Safe zones</span>
                </div>
                {liveMarkers.length > 0 && (
                  <div className="mt-4 rounded-2xl border border-sky-200 bg-sky-50/80 p-4">
                    <h3 className="font-semibold text-sky-900">Live shared locations</h3>
                    <p className="text-sm text-sky-800 mt-1">These markers update in real time as users share their location.</p>
                    <div className="mt-3 space-y-3">
                      {liveMarkers.map((marker) => (
                        <div key={marker.id} className="rounded-xl border border-sky-200 bg-white/80 p-3">
                          <div className="flex items-center justify-between gap-3">
                            <p className="font-medium text-slate-800">{marker.label}</p>
                            <span className="text-xs font-semibold uppercase tracking-wide text-sky-700">live</span>
                          </div>
                          <p className="text-xs text-slate-500 mt-1">
                            {marker.latitude.toFixed(4)}, {marker.longitude.toFixed(4)}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                <div className="mt-6 grid gap-4 lg:grid-cols-2">
                  <section className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4">
                    <h3 className="font-semibold text-emerald-900">Safe zones near you</h3>
                    <p className="text-sm text-emerald-800 mt-1">Nearby hospitals and police locations are marked here as safe places.</p>
                    <div className="mt-3 space-y-3">
                      {safeNearby.length === 0 && <p className="text-sm text-emerald-800">No backend safe spots available yet.</p>}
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
                      {unsafeNearby.length === 0 && <p className="text-sm text-amber-800">No reported unsafe areas with map coordinates yet.</p>}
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
