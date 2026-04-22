/**
 * Renders the main user dashboard and quick-access safety actions.
 */
import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import api, { extractCollection } from "../services/api";

export default function Dashboard() {
  const navigate = useNavigate();
  const [alerts, setAlerts] = useState([]);
  const [notificationCount, setNotificationCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isLoudAlertActive, setIsLoudAlertActive] = useState(false);
  const loudAlertAudioRef = useRef(null);
  const loudAlertCtxRef = useRef(null);
  const loudAlertOscRef = useRef(null);

  // Stops either the loaded siren audio file or the fallback synthesized tone.
  const stopLoudAlert = () => {
    if (loudAlertAudioRef.current) {
      loudAlertAudioRef.current.pause();
      loudAlertAudioRef.current.currentTime = 0;
    }
    if (loudAlertOscRef.current) {
      try {
        loudAlertOscRef.current.stop();
      } catch {}
      loudAlertOscRef.current.disconnect();
      loudAlertOscRef.current = null;
    }
    if (loudAlertCtxRef.current) {
      loudAlertCtxRef.current.close().catch(() => {});
      loudAlertCtxRef.current = null;
    }
    setIsLoudAlertActive(false);
  };

  // Creates a browser-generated siren when the audio file cannot be played.
  const startFallbackSiren = () => {
    const AudioContextRef = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextRef) return false;
    const ctx = new AudioContextRef();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sawtooth";
    gain.gain.value = 0.18;
    osc.connect(gain);
    gain.connect(ctx.destination);

    const now = ctx.currentTime;
    let t = now;
    while (t < now + 30) {
      osc.frequency.setValueAtTime(700, t);
      osc.frequency.linearRampToValueAtTime(1400, t + 0.5);
      osc.frequency.linearRampToValueAtTime(700, t + 1.0);
      t += 1.0;
    }

    osc.start(now);
    loudAlertCtxRef.current = ctx;
    loudAlertOscRef.current = osc;
    return true;
  };

  // Starts the loud alert feature and falls back if media playback is blocked.
  const startLoudAlert = async () => {
    try {
      if (!loudAlertAudioRef.current) {
        loudAlertAudioRef.current = new Audio("/sounds/nepal-police-siren.mp3");
        loudAlertAudioRef.current.loop = true;
      }
      await loudAlertAudioRef.current.play();
      setIsLoudAlertActive(true);
      setError("");
    } catch {
      const started = startFallbackSiren();
      if (started) {
        setIsLoudAlertActive(true);
        setError("");
      } else {
        setError("Audio is not supported in this browser.");
      }
    }
  };

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      api.get("/api/alerts/community").then(({ data }) => extractCollection(data)),
      api.get("/api/notifications").then(({ data }) => extractCollection(data)),
    ]).then(([nextAlerts, notifications]) => {
      if (!cancelled) {
        setAlerts(nextAlerts);
        setNotificationCount(notifications.filter((item) => item.read === false).length);
      }
    }).catch(() => {
      if (!cancelled) {
        setAlerts([]);
        setNotificationCount(0);
        setError("Dashboard safety data could not be fully loaded.");
      }
    }).finally(() => {
      if (!cancelled) setLoading(false);
    });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    return () => {
      if (loudAlertAudioRef.current) {
        loudAlertAudioRef.current.pause();
        loudAlertAudioRef.current.currentTime = 0;
      }
      if (loudAlertOscRef.current) {
        try {
          loudAlertOscRef.current.stop();
        } catch {}
        loudAlertOscRef.current.disconnect();
        loudAlertOscRef.current = null;
      }
      if (loudAlertCtxRef.current) {
        loudAlertCtxRef.current.close().catch(() => {});
        loudAlertCtxRef.current = null;
      }
    };
  }, []);

  const handleQuickAction = (action) => {
    if (action === "Share Location") navigate("/location-sharing");
    else if (action === "Fake Call") navigate("/fake-call");
    else if (action === "Loud Alert") {
      if (isLoudAlertActive) stopLoudAlert();
      else startLoudAlert();
    }
  };

  const displayAlerts = alerts;

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-600 via-fuchsia-600 to-sky-500 text-slate-900 flex flex-col">
      <Navbar />
      <main className="w-[92vw] md:w-[70vw] max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 flex-1 flex items-center justify-center">
        <div className="rounded-3xl bg-white border border-slate-200/70 shadow-sm overflow-hidden md:min-w-[50vw] md:min-h-[50vh]">
          <div className="bg-gradient-to-r from-violet-600 to-fuchsia-500 p-6 text-white">
            <div className="flex items-center justify-between mb-6">
              <h1 className="text-2xl font-semibold">Hi, you&apos;re safe 💜</h1>
              <button type="button" onClick={() => navigate("/notifications")} className="relative p-2 rounded-full hover:bg-white/10 transition">
                <span className="text-xl">🔔</span>
                {notificationCount > 0 && (
                  <span className="absolute top-1 right-1 h-4 min-w-4 rounded-full bg-amber-400 px-1 text-[10px] font-semibold text-white flex items-center justify-center">
                    {notificationCount > 9 ? "9+" : notificationCount}
                  </span>
                )}
              </button>
            </div>
            <div className="rounded-3xl bg-white/10 border border-white/30 p-6 text-center">
              <button
                type="button"
                onClick={() => navigate("/sos")}
                className="relative mx-auto w-28 h-28 rounded-full bg-white text-rose-600 flex items-center justify-center text-2xl font-bold shadow-2xl hover:scale-105 transition"
              >
                <span className="absolute inset-0 rounded-full bg-white/30 blur-lg" />
                <span className="absolute inset-0 rounded-full border-2 border-white/40 animate-ping opacity-75" />
                <span className="relative">SOS</span>
              </button>
              <p className="text-white/90 text-sm mt-3">Tap in emergency</p>
            </div>
          </div>

          <div className="p-6 space-y-6">
            {error && (
              <div className="p-3 rounded-xl bg-amber-50 text-amber-800 text-sm">{error}</div>
            )}
            <div>
              <h2 className="text-sm font-semibold text-slate-700 mb-3">Quick Actions</h2>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: "Share\nLocation", icon: "📍" },
                  { label: "Fake\nCall", icon: "📞" },
                  { label: "Loud\nAlert", icon: "🔊" },
                ].map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => handleQuickAction(item.label.replace("\n", " "))}
                    className="rounded-2xl bg-slate-50 border border-slate-200/70 px-2 py-4 text-slate-700 font-semibold shadow-sm hover:border-violet-200 hover:text-violet-600 transition flex flex-col items-center gap-1"
                  >
                    <span className="text-xl">{item.icon}</span>
                    <span className="whitespace-pre-line text-center text-xs">
                      {item.label === "Loud\nAlert" && isLoudAlertActive ? "Stop\nAlert" : item.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-2xl bg-slate-50 border border-slate-200/70 p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-2xl">🛡️</span>
                <div>
                  <p className="text-sm font-semibold text-slate-700">Safety Status</p>
                  <p className="text-xs text-slate-500">No alerts detected nearby</p>
                </div>
              </div>
              <span className="text-xs text-slate-500">🔋 Ready</span>
            </div>

            <div className="rounded-2xl bg-slate-50 border border-slate-200/70 p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-slate-700">Recent Community Alerts</h3>
                <button type="button" onClick={() => navigate("/community-alerts")} className="text-xs text-violet-600 font-semibold hover:underline">See All</button>
              </div>
              {loading ? (
                <p className="text-sm text-slate-500 py-4">Loading alerts...</p>
              ) : displayAlerts.length === 0 ? (
                <p className="text-sm text-slate-500 py-4">No community alerts yet.</p>
              ) : (
                <div className="space-y-3">
                  {displayAlerts.slice(0, 3).map((alert, i) => (
                    <div key={alert.id || i} className="rounded-2xl bg-white border border-slate-200/70 p-3 shadow-sm">
                      <p className="text-sm font-semibold text-slate-700">{alert.title}</p>
                      <p className="text-xs text-slate-500">{alert.location} · {alert.time}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
      <Footer />

      {isLoudAlertActive && (
        <div className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center px-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 text-center">
            <h3 className="text-xl font-semibold text-slate-900">Police Siren Active</h3>
            <p className="text-sm text-slate-600 mt-2">Tap close to stop the sound.</p>
            <button
              type="button"
              onClick={stopLoudAlert}
              className="mt-5 w-full rounded-xl py-3 text-white bg-rose-600 font-semibold hover:opacity-90"
            >
              Close Alert
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
