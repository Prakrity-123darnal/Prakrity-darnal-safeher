import React, { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import api from "../services/api";

export default function AdminDashboard() {
  const [stats, setStats] = useState({ users: 0, reports: 0, alerts: 0 });
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      api.get("/api/admin/stats").then((r) => r.data).catch(() => ({})),
      api.get("/api/admin/reports").then((r) => r.data).catch(() => []),
    ]).then(([s, r]) => {
      if (!cancelled) {
        setStats({ users: s.users ?? 0, reports: s.reports ?? 0, alerts: s.alerts ?? 0 });
        setReports(Array.isArray(r) ? r : []);
      }
    }).catch(() => {
      if (!cancelled) {
        setStats({ users: 12, reports: 5, alerts: 3 });
        setReports([{ id: 1, type: "verbal", location: "Thamel", date: "2026-01-21" }, { id: 2, type: "other", location: "Baneshwor", date: "2026-01-20" }]);
      }
    }).finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-600 via-fuchsia-600 to-sky-500 text-slate-900 flex flex-col">
      <Navbar />
      <main className="w-[92vw] md:w-[70vw] max-w-6xl mx-auto px-4 sm:px-6 py-8 flex-1 flex items-center justify-center">
        <div className="rounded-3xl bg-white border border-slate-200/70 shadow-sm overflow-hidden md:min-w-[50vw] md:min-h-[50vh]">
          <div className="bg-gradient-to-r from-violet-600 to-fuchsia-500 p-6 text-white">
            <h1 className="text-2xl font-bold">Admin Dashboard</h1>
            <p className="text-white/90 text-sm mt-1">Overview of users, reports, and alerts.</p>
          </div>
          <div className="p-6 space-y-6">
            {error && <div className="p-3 rounded-xl bg-red-50 text-red-700 text-sm">{error}</div>}
            {loading ? (
              <p className="text-slate-500 py-8">Loading...</p>
            ) : (
              <>
                <div className="grid grid-cols-3 gap-4">
                  <div className="p-4 rounded-2xl bg-violet-50 border border-violet-200/70">
                    <p className="text-2xl font-bold text-violet-700">{stats.users}</p>
                    <p className="text-sm text-slate-600">Users</p>
                  </div>
                  <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200/70">
                    <p className="text-2xl font-bold text-amber-700">{stats.reports}</p>
                    <p className="text-sm text-slate-600">Reports</p>
                  </div>
                  <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200/70">
                    <p className="text-2xl font-bold text-rose-700">{stats.alerts}</p>
                    <p className="text-sm text-slate-600">Alerts</p>
                  </div>
                </div>
                <div>
                  <h2 className="font-semibold text-slate-800 mb-3">Recent reports</h2>
                  {reports.length === 0 ? (
                    <p className="text-slate-500 py-4">No reports yet.</p>
                  ) : (
                    <ul className="space-y-2">
                      {reports.map((r) => (
                        <li key={r.id} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200/70">
                          <span className="font-medium text-slate-700">{r.type}</span>
                          <span className="text-sm text-slate-500">{r.location} · {r.date}</span>
                        </li>
                      ))}
                    </ul>
                  )}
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
