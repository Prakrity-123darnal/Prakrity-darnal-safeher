import React, { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import api, { extractCollection } from "../services/api";

const levelColors = { caution: "bg-amber-100 text-amber-800", safe: "bg-emerald-100 text-emerald-800", unsafe: "bg-rose-100 text-rose-800" };

export default function CommunityAlerts() {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    api.get("/api/alerts/community").then(({ data }) => {
      if (!cancelled) setAlerts(extractCollection(data));
    }).catch(() => {
      if (!cancelled) setError("Community alerts could not be loaded.");
    }).finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-600 via-fuchsia-600 to-sky-500 text-slate-900 flex flex-col">
      <Navbar />
      <main className="w-[92vw] md:w-[70vw] max-w-6xl mx-auto px-4 sm:px-6 py-8 flex-1 flex items-center justify-center">
        <div className="rounded-3xl bg-white border border-slate-200/70 shadow-sm overflow-hidden md:min-w-[50vw] md:min-h-[50vh]">
          <div className="bg-gradient-to-r from-violet-600 to-fuchsia-500 p-6 text-white">
            <h1 className="text-2xl font-bold">Community Alerts</h1>
            <p className="text-white/90 text-sm mt-1">Reports from the community to help you stay aware of your surroundings.</p>
          </div>
          <div className="p-6">
            {error && <div className="mb-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">{error}</div>}
            {loading ? (
              <p className="text-slate-500 py-8">Loading alerts...</p>
            ) : alerts.length === 0 ? (
              <p className="text-slate-500 py-8 text-center">No community alerts yet. Be the first to report.</p>
            ) : (
              <ul className="space-y-4">
                {alerts.map((alert) => (
                  <li key={alert.id} className="p-4 rounded-2xl border border-slate-200/70 bg-slate-50">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-semibold text-slate-800">{alert.title}</p>
                        <p className="text-sm text-slate-500 mt-1">{alert.location}</p>
                        <p className="text-xs text-slate-400 mt-1">{alert.time}</p>
                      </div>
                      <span className={`shrink-0 px-2 py-1 rounded-lg text-xs font-medium ${levelColors[alert.level] || "bg-slate-100 text-slate-600"}`}>{alert.level}</span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
