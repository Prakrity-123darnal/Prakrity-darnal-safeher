import React, { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import api, { extractCollection } from "../services/api";
import { emergencyNumbers } from "../utils/mockData";

export default function EmergencyServices() {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    api.get("/api/emergency").then(({ data }) => {
      if (!cancelled) setList(extractCollection(data));
    }).catch(() => {
      if (!cancelled) setList(emergencyNumbers);
    }).finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  const displayList = list.length ? list : emergencyNumbers;

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-600 via-fuchsia-600 to-sky-500 text-slate-900 flex flex-col">
      <Navbar />
      <main className="w-[92vw] md:w-[70vw] max-w-6xl mx-auto px-4 sm:px-6 py-8 flex-1 flex items-center justify-center">
        <div className="rounded-3xl bg-white border border-slate-200/70 shadow-sm overflow-hidden md:min-w-[50vw] md:min-h-[50vh]">
          <div className="bg-gradient-to-r from-rose-500 to-rose-600 p-6 text-white">
            <h1 className="text-2xl font-bold">Emergency Services</h1>
            <p className="text-white/90 text-sm mt-1">Call these numbers when you need immediate help.</p>
          </div>
          <div className="p-6">
            {loading ? (
              <p className="text-slate-500 py-8">Loading...</p>
            ) : (
              <ul className="space-y-4">
                {displayList.map((s) => (
                  <li key={s.name} className="flex items-center justify-between p-4 rounded-2xl border border-slate-200/70 bg-slate-50">
                    <div>
                      <p className="font-semibold text-slate-800">{s.name}</p>
                      <p className="text-sm text-slate-500">{s.desc}</p>
                    </div>
                    <a href={`tel:${s.number}`} className="px-4 py-2 rounded-xl bg-rose-500 text-white font-semibold hover:bg-rose-600">Call {s.number}</a>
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
