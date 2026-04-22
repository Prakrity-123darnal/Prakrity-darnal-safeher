import React, { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import api, { extractCollection } from "../services/api";

const categoryColors = {
  "self-defense": "bg-emerald-100 text-emerald-800",
  legal: "bg-amber-100 text-amber-800",
  emotional: "bg-sky-100 text-sky-800",
};

export default function Resources() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    api.get("/api/resources").then(({ data }) => {
      if (!cancelled) setItems(extractCollection(data));
    }).catch(() => {
      if (!cancelled) setError("Resources could not be loaded.");
    }).finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-600 via-fuchsia-600 to-sky-500 text-slate-900 flex flex-col">
      <Navbar />
      <main className="w-[92vw] md:w-[70vw] max-w-6xl mx-auto px-4 sm:px-6 py-8 flex-1 flex items-center justify-center">
        <div className="rounded-3xl bg-white border border-slate-200/70 shadow-sm overflow-hidden md:min-w-[50vw] md:min-h-[50vh]">
          <div className="bg-gradient-to-r from-violet-600 to-fuchsia-500 p-6 text-white">
            <h1 className="text-2xl font-bold">Resources</h1>
            <p className="text-white/90 text-sm mt-1">Self-defense, legal rights, helplines, and emotional support.</p>
          </div>
          <div className="p-6">
            {error && <div className="mb-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">{error}</div>}
            {loading ? (
              <p className="text-slate-500 py-8">Loading resources...</p>
            ) : items.length === 0 ? (
              <p className="text-slate-500 py-8 text-center">No resources available right now.</p>
            ) : (
              <div className="grid sm:grid-cols-2 gap-4">
                {items.map((r) => (
                  <div key={r.id} className="p-5 rounded-2xl border border-slate-200/70 bg-slate-50 hover:border-violet-200 transition">
                    <div className="flex items-center justify-between gap-3">
                      <h3 className="font-semibold text-slate-800">{r.title}</h3>
                      {r.category && (
                        <span className={`rounded-full px-2 py-1 text-xs font-medium ${categoryColors[r.category] || "bg-slate-100 text-slate-600"}`}>
                          {r.category}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-slate-600 mt-1">{r.description}</p>
                    {r.link && (
                      <a
                        href={r.link}
                        target={r.link.startsWith("http") ? "_blank" : undefined}
                        rel={r.link.startsWith("http") ? "noreferrer" : undefined}
                        className="mt-3 inline-block text-violet-600 text-sm font-medium hover:underline"
                      >
                        Learn more →
                      </a>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
