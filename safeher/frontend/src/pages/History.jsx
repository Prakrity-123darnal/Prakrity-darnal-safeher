import React, { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import api, { extractCollection } from "../services/api";

export default function History() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    api.get("/api/history").then(({ data }) => {
      if (!cancelled) setItems(extractCollection(data));
    }).catch(() => {
      if (!cancelled) setError("History could not be loaded.");
    }).finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-600 via-fuchsia-600 to-sky-500 text-slate-900 flex flex-col">
      <Navbar />
      <main className="w-[92vw] md:w-[70vw] max-w-6xl mx-auto px-4 sm:px-6 py-8 flex-1 flex items-center justify-center">
        <div className="rounded-3xl bg-white border border-slate-200/70 shadow-sm overflow-hidden md:min-w-[50vw] md:min-h-[50vh]">
          <div className="bg-gradient-to-r from-violet-600 to-fuchsia-500 p-6 text-white">
            <h1 className="text-2xl font-bold">History</h1>
            <p className="text-white/90 text-sm mt-1">Your SOS alerts, location shares, and reports.</p>
          </div>
          <div className="p-6">
            {error && <div className="mb-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">{error}</div>}
            {loading ? (
              <p className="text-slate-500 py-8">Loading history...</p>
            ) : items.length === 0 ? (
              <p className="text-slate-500 py-8 text-center">No activity yet.</p>
            ) : (
              <ul className="space-y-4">
                {items.map((item) => (
                  <li key={item.id} className="p-4 rounded-2xl border border-slate-200/70 bg-slate-50">
                    <p className="font-semibold text-slate-800">{item.type}</p>
                    <p className="text-sm text-slate-600 mt-1">{item.detail}</p>
                    <p className="text-xs text-slate-400 mt-2">{item.date}</p>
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
