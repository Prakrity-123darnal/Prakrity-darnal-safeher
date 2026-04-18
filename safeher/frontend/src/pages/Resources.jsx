import React, { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import api from "../services/api";
import { resources } from "../utils/mockData";

export default function Resources() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    api.get("/api/resources").then(({ data }) => {
      if (!cancelled && Array.isArray(data)) setItems(data);
    }).catch(() => {
      if (!cancelled) setItems(resources);
    }).finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  const displayList = items.length ? items : resources;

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
            {loading ? (
              <p className="text-slate-500 py-8">Loading resources...</p>
            ) : (
              <div className="grid sm:grid-cols-2 gap-4">
                {displayList.map((r) => (
                  <div key={r.id} className="p-5 rounded-2xl border border-slate-200/70 bg-slate-50 hover:border-violet-200 transition">
                    <h3 className="font-semibold text-slate-800">{r.title}</h3>
                    <p className="text-sm text-slate-600 mt-1">{r.description}</p>
                    <button type="button" className="mt-3 text-violet-600 text-sm font-medium hover:underline">Learn more →</button>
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
