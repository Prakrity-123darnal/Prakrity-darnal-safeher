/**
 * Allows the user to start location sharing and monitor the current
 * geographic position reported by the browser.
 */
import React, { useContext, useEffect, useRef, useState } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import api from "../services/api";
import { AuthContext } from "../context/AuthContext";
import { closeSocketConnection, ensureSocketConnection } from "../services/socket";
import { fallbackLocation, safeZones, sortZonesByDistance, unsafeZones } from "../utils/safetyZones";

export default function LocationSharing() {
  const { user } = useContext(AuthContext);
  const [sharing, setSharing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [location, setLocation] = useState(null);
  const [duration, setDuration] = useState(30);
  const [socketStatus, setSocketStatus] = useState("Disconnected");
  const stopSharingAtRef = useRef(null);
  const current = location || fallbackLocation;
  const nearbySafeZones = sortZonesByDistance(current, safeZones).slice(0, 4);
  const nearbyUnsafeZones = sortZonesByDistance(current, unsafeZones).slice(0, 2);
  const delta = 0.01;
  const bbox = `${current.lng - delta}%2C${current.lat - delta}%2C${current.lng + delta}%2C${current.lat + delta}`;
  const mapUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${current.lat}%2C${current.lng}`;

  useEffect(() => {
    if (!navigator.geolocation) {
      setError("Geolocation is not supported by your browser.");
      return;
    }
    if (sharing) {
      const socket = ensureSocketConnection();
      const handleConnect = () => setSocketStatus("Connected");
      const handleDisconnect = () => setSocketStatus("Disconnected");

      socket.on("connect", handleConnect);
      socket.on("disconnect", handleDisconnect);
      setSocketStatus(socket.connected ? "Connected" : "Connecting...");

      const id = navigator.geolocation.watchPosition(
        async (pos) => {
          const nextLocation = {
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
          };
          setLocation(nextLocation);

          if (user?.id) {
            socket.emit("sendLocation", {
              userId: user.id,
              latitude: nextLocation.lat,
              longitude: nextLocation.lng,
            });
          }

          // Persists the user's latest location through the REST API as well
          // so non-socket views can still read the newest saved coordinates.
          try {
            await api.post("/api/location", {
              latitude: nextLocation.lat,
              longitude: nextLocation.lng,
            });
          } catch (_) {}
        },
        () => setError("Could not get location.")
      );

      return () => {
        navigator.geolocation.clearWatch(id);
        socket.off("connect", handleConnect);
        socket.off("disconnect", handleDisconnect);
      };
    } else {
      setLocation(null);
      setSocketStatus("Disconnected");
    }
  }, [sharing]);

  useEffect(() => {
    if (!sharing || !stopSharingAtRef.current) return undefined;

    const msRemaining = stopSharingAtRef.current - Date.now();
    if (msRemaining <= 0) {
      setSharing(false);
      return undefined;
    }

    const timeoutId = window.setTimeout(() => {
      setSharing(false);
    }, msRemaining);

    return () => window.clearTimeout(timeoutId);
  }, [sharing]);

  useEffect(() => {
    return () => {
      closeSocketConnection();
    };
  }, []);

  const handleStart = async () => {
    setLoading(true);
    setError("");
    try {
      await api.post("/api/location/share", { durationMinutes: duration });
      stopSharingAtRef.current = Date.now() + duration * 60 * 1000;
      setSharing(true);
    } catch (err) {
      setError(err.response?.data?.message || "The backend could not confirm location sharing. The interface will continue showing the device location locally.");
      stopSharingAtRef.current = Date.now() + duration * 60 * 1000;
      setSharing(true);
    } finally {
      setLoading(false);
    }
  };

  const handleStop = () => {
    stopSharingAtRef.current = null;
    closeSocketConnection();
    setSharing(false);
  };
  const recenter = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => setError("Unable to refresh current location.")
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-600 via-fuchsia-600 to-sky-500 text-slate-900 flex flex-col">
      <Navbar />
      <main className="w-[92vw] md:w-[70vw] max-w-6xl mx-auto px-4 sm:px-6 py-8 flex-1 flex items-center justify-center">
        <div className="rounded-3xl bg-white border border-slate-200/70 shadow-sm overflow-hidden md:min-w-[50vw] md:min-h-[50vh]">
          <div className="bg-gradient-to-r from-violet-600 to-fuchsia-500 p-6 text-white">
            <h1 className="text-2xl font-bold">Location Sharing</h1>
            <p className="text-white/90 text-sm mt-1">Share your live location with trusted contacts for a set time.</p>
          </div>
          <div className="p-6 space-y-6">
            {error && <div className="p-3 rounded-xl bg-amber-50 text-amber-800 text-sm">{error}</div>}
            {!sharing ? (
              <>
                <label className="block">
                  <span className="text-sm font-medium text-slate-700">Share for (minutes)</span>
                  <select value={duration} onChange={(e) => setDuration(Number(e.target.value))} className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-3">
                    <option value={15}>15</option>
                    <option value={30}>30</option>
                    <option value={60}>60</option>
                  </select>
                </label>
                <button type="button" onClick={handleStart} disabled={loading} className="w-full py-3 rounded-xl bg-violet-600 text-white font-semibold hover:opacity-90 disabled:opacity-60">
                  {loading ? "Starting..." : "Start sharing location"}
                </button>
              </>
            ) : (
              <>
                <div className="rounded-2xl border border-slate-200 overflow-hidden">
                  <iframe title="Live location map" src={mapUrl} className="w-full h-72" loading="lazy" />
                </div>
                <div className="rounded-2xl bg-slate-100 border border-slate-200 p-4 text-center">
                  <p className="font-semibold text-slate-800">Sharing live location</p>
                  {location ? (
                    <p className="text-sm text-slate-500 mt-1">{location.lat.toFixed(5)}, {location.lng.toFixed(5)}</p>
                  ) : (
                    <p className="text-sm text-slate-500 mt-1">Getting position...</p>
                  )}
                  <p className="text-xs text-slate-500 mt-1">Live channel: {socketStatus}</p>
                  <button
                    type="button"
                    onClick={recenter}
                    className="mt-3 px-3 py-1.5 rounded-lg bg-violet-600 text-white text-sm hover:opacity-90"
                  >
                    Recenter
                  </button>
                </div>
                <div className="grid gap-4 lg:grid-cols-2">
                  <section className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4">
                    <h2 className="text-base font-semibold text-emerald-900">Marked safe zones</h2>
                    <p className="text-sm text-emerald-800 mt-1">Nearby hospitals and police stations are highlighted here while you share your live location.</p>
                    <div className="mt-3 space-y-3">
                      {nearbySafeZones.map((zone) => (
                        <div key={zone.id} className="rounded-xl border border-emerald-200 bg-white/80 p-3">
                          <div className="flex items-center justify-between gap-3">
                            <p className="font-medium text-slate-800">{zone.name}</p>
                            <span className="text-xs font-semibold uppercase tracking-wide text-emerald-700">{zone.category}</span>
                          </div>
                          <p className="text-xs text-slate-500 mt-1">{zone.distanceKm.toFixed(2)} km away</p>
                        </div>
                      ))}
                    </div>
                  </section>
                  <section className="rounded-2xl border border-amber-200 bg-amber-50/80 p-4">
                    <h2 className="text-base font-semibold text-amber-900">Unsafe zones nearby</h2>
                    <p className="text-sm text-amber-800 mt-1">Reported caution areas stay separate from the safe-zone list.</p>
                    <div className="mt-3 space-y-3">
                      {nearbyUnsafeZones.map((zone) => (
                        <div key={zone.id} className="rounded-xl border border-amber-200 bg-white/80 p-3">
                          <div className="flex items-center justify-between gap-3">
                            <p className="font-medium text-slate-800">{zone.name}</p>
                            <span className="text-xs font-semibold uppercase tracking-wide text-amber-700">{zone.category}</span>
                          </div>
                          <p className="text-xs text-slate-500 mt-1">{zone.distanceKm.toFixed(2)} km away</p>
                        </div>
                      ))}
                    </div>
                  </section>
                </div>
                <button type="button" onClick={handleStop} className="w-full py-3 rounded-xl border-2 border-rose-200 text-rose-600 font-semibold hover:bg-rose-50">Stop sharing</button>
              </>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
