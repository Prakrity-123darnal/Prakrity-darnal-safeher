import React, { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import api from "../services/api";

export default function AdminDashboard() {
  const [stats, setStats] = useState({ users: 0, reports: 0, alerts: 0 });
  const [reports, setReports] = useState([]);
  const [users, setUsers] = useState([]);
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("reports");
  const [reportFilter, setReportFilter] = useState("all");
  const [userQuery, setUserQuery] = useState("");
  const [reportUpdatingId, setReportUpdatingId] = useState("");

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      api.get("/api/admin/stats").then((r) => r.data),
      api.get("/api/admin/reports").then((r) => r.data),
      api.get("/api/admin/users").then((r) => r.data),
      api.get("/api/admin/locations").then((r) => r.data),
    ]).then(([s, r, u, l]) => {
      if (!cancelled) {
        setStats({ users: s.users ?? 0, reports: s.reports ?? 0, alerts: s.alerts ?? 0 });
        setReports(Array.isArray(r) ? r : []);
        setUsers(Array.isArray(u) ? u : []);
        setLocations(Array.isArray(l) ? l : []);
      }
    }).catch(() => {
      if (!cancelled) {
        setError("Admin data could not be loaded.");
      }
    }).finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  const handleToggleAuthoritiesShare = async (report) => {
    try {
      setReportUpdatingId(report.id);
      const nextValue = !report.sharedWithAuthorities;
      await api.patch(`/api/admin/reports/${report.id}`, {
        sharedWithAuthorities: nextValue,
      });
      setReports((prev) =>
        prev.map((entry) =>
          entry.id === report.id
            ? { ...entry, sharedWithAuthorities: nextValue }
            : entry
        )
      );
    } catch (err) {
      setError(err.response?.data?.message || "Could not update report.");
    } finally {
      setReportUpdatingId("");
    }
  };

  const filteredReports = reports.filter((report) => {
    if (reportFilter === "shared") return report.sharedWithAuthorities;
    if (reportFilter === "unshared") return !report.sharedWithAuthorities;
    return true;
  });

  const filteredUsers = users.filter((user) => {
    const query = userQuery.trim().toLowerCase();
    if (!query) return true;
    return [user.name, user.email, user.phone]
      .filter(Boolean)
      .some((value) => String(value).toLowerCase().includes(query));
  });

  const tabs = [
    { id: "reports", label: "Reports" },
    { id: "users", label: "Users" },
    { id: "map", label: "Map & Live" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-600 via-fuchsia-600 to-sky-500 text-slate-900 flex flex-col">
      <Navbar />
      <main className="w-[94vw] max-w-7xl mx-auto px-4 sm:px-6 py-8 flex-1 flex items-center justify-center">
        <div className="rounded-3xl bg-white border border-slate-200/70 shadow-sm overflow-hidden w-full">
          <div className="bg-gradient-to-r from-violet-600 to-fuchsia-500 p-6 text-white">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <h1 className="text-2xl font-bold">Admin Dashboard</h1>
                <p className="text-white/90 text-sm mt-1">Manage reports, monitor users, and review live location activity.</p>
              </div>
              <div className="flex flex-wrap gap-3">
                <div className="rounded-2xl bg-white/10 border border-white/20 px-4 py-3 min-w-[130px]">
                  <p className="text-2xl font-bold">{stats.users}</p>
                  <p className="text-xs text-white/80 uppercase tracking-wide">Users</p>
                </div>
                <div className="rounded-2xl bg-white/10 border border-white/20 px-4 py-3 min-w-[130px]">
                  <p className="text-2xl font-bold">{stats.reports}</p>
                  <p className="text-xs text-white/80 uppercase tracking-wide">Reports</p>
                </div>
                <div className="rounded-2xl bg-white/10 border border-white/20 px-4 py-3 min-w-[130px]">
                  <p className="text-2xl font-bold">{stats.alerts}</p>
                  <p className="text-xs text-white/80 uppercase tracking-wide">7-Day Alerts</p>
                </div>
              </div>
            </div>
          </div>
          <div className="p-6 space-y-6">
            {error && <div className="p-3 rounded-xl bg-red-50 text-red-700 text-sm">{error}</div>}
            {loading ? (
              <p className="text-slate-500 py-8">Loading...</p>
            ) : (
              <>
                <div className="flex flex-wrap gap-3 border-b border-slate-200 pb-4">
                  {tabs.map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                        activeTab === tab.id
                          ? "bg-violet-600 text-white"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {activeTab === "reports" && (
                  <section className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h2 className="font-semibold text-slate-800">Report management</h2>
                        <p className="text-sm text-slate-500">Review, triage, and track which reports were shared onward.</p>
                      </div>
                      <div className="flex gap-2">
                        {[
                          { id: "all", label: "All" },
                          { id: "unshared", label: "Needs action" },
                          { id: "shared", label: "Shared" },
                        ].map((option) => (
                          <button
                            key={option.id}
                            type="button"
                            onClick={() => setReportFilter(option.id)}
                            className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                              reportFilter === option.id
                                ? "bg-amber-500 text-white"
                                : "bg-amber-50 text-amber-800"
                            }`}
                          >
                            {option.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {filteredReports.length === 0 ? (
                      <p className="text-slate-500 py-4">No reports match this filter.</p>
                    ) : (
                      <div className="grid gap-4 lg:grid-cols-2">
                        {filteredReports.map((report) => (
                          <article key={report.id} className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                            <div className="flex items-start justify-between gap-3">
                              <div>
                                <p className="font-semibold text-slate-800 capitalize">{report.type} report</p>
                                <p className="text-xs text-slate-500 mt-1">{report.referenceNumber} · {report.date}</p>
                              </div>
                              <span className={`rounded-full px-2 py-1 text-xs font-semibold ${
                                report.sharedWithAuthorities
                                  ? "bg-emerald-100 text-emerald-800"
                                  : "bg-amber-100 text-amber-800"
                              }`}>
                                {report.sharedWithAuthorities ? "Shared onward" : "Needs admin action"}
                              </span>
                            </div>
                            <p className="text-sm text-slate-600 mt-3">{report.description}</p>
                            <div className="mt-3 space-y-1 text-sm text-slate-500">
                              <p><span className="font-medium text-slate-700">Location:</span> {report.location}</p>
                              <p><span className="font-medium text-slate-700">Submitted by:</span> {report.submittedBy}</p>
                              {report.when && <p><span className="font-medium text-slate-700">When:</span> {report.when}</p>}
                            </div>
                            <div className="mt-4 flex items-center justify-between gap-3">
                              <button
                                type="button"
                                onClick={() => handleToggleAuthoritiesShare(report)}
                                disabled={reportUpdatingId === report.id}
                                className="rounded-xl bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-60"
                              >
                                {reportUpdatingId === report.id
                                  ? "Updating..."
                                  : report.sharedWithAuthorities
                                    ? "Mark as not shared"
                                    : "Mark shared with authorities"}
                              </button>
                              <span className="text-xs text-slate-400">
                                {report.anonymous ? "Anonymous" : "Linked account"}
                              </span>
                            </div>
                          </article>
                        ))}
                      </div>
                    )}
                  </section>
                )}

                {activeTab === "users" && (
                  <section className="space-y-4">
                    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                      <div>
                        <h2 className="font-semibold text-slate-800">User oversight</h2>
                        <p className="text-sm text-slate-500">Search registered users, verification state, and contact details.</p>
                      </div>
                      <input
                        type="search"
                        value={userQuery}
                        onChange={(event) => setUserQuery(event.target.value)}
                        placeholder="Search name, email, or phone"
                        className="w-full lg:w-80 rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-700"
                      />
                    </div>

                    {filteredUsers.length === 0 ? (
                      <p className="text-slate-500 py-4">No users match your search.</p>
                    ) : (
                      <div className="overflow-x-auto rounded-2xl border border-slate-200">
                        <table className="min-w-full bg-white text-sm">
                          <thead className="bg-slate-50 text-slate-600">
                            <tr>
                              <th className="px-4 py-3 text-left font-semibold">Name</th>
                              <th className="px-4 py-3 text-left font-semibold">Email</th>
                              <th className="px-4 py-3 text-left font-semibold">Phone</th>
                              <th className="px-4 py-3 text-left font-semibold">Status</th>
                              <th className="px-4 py-3 text-left font-semibold">Created</th>
                            </tr>
                          </thead>
                          <tbody>
                            {filteredUsers.map((user) => (
                              <tr key={user.id} className="border-t border-slate-100">
                                <td className="px-4 py-3 font-medium text-slate-800">{user.name}</td>
                                <td className="px-4 py-3 text-slate-600">{user.email}</td>
                                <td className="px-4 py-3 text-slate-600">{user.phone || "Not provided"}</td>
                                <td className="px-4 py-3">
                                  <span className={`rounded-full px-2 py-1 text-xs font-semibold ${
                                    user.isAdmin
                                      ? "bg-slate-100 text-slate-700"
                                      : user.verified
                                        ? "bg-emerald-100 text-emerald-800"
                                        : "bg-amber-100 text-amber-800"
                                  }`}>
                                    {user.isAdmin ? "Admin" : user.verified ? "Verified" : "Pending verification"}
                                  </span>
                                </td>
                                <td className="px-4 py-3 text-slate-500">{new Date(user.createdAt).toISOString().slice(0, 10)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </section>
                )}

                {activeTab === "map" && (
                  <section className="space-y-4">
                    <div>
                      <h2 className="font-semibold text-slate-800">Map and live location review</h2>
                      <p className="text-sm text-slate-500">Latest saved coordinates coming from users who shared their location.</p>
                    </div>
                    {locations.length === 0 ? (
                      <p className="text-slate-500 py-4">No saved user locations yet.</p>
                    ) : (
                      <div className="grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
                        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                          <div className="rounded-2xl border border-slate-200 overflow-hidden">
                            <iframe
                              title="Admin safety map"
                              src={`https://www.openstreetmap.org/export/embed.html?bbox=85.28%2C27.69%2C85.36%2C27.75&layer=mapnik`}
                              className="h-80 w-full"
                              loading="lazy"
                            />
                          </div>
                          <p className="mt-3 text-xs text-slate-500">The embedded map gives the admin geographic context; the live location list below shows the exact coordinates being tracked.</p>
                        </div>
                        <div className="space-y-3">
                          {locations.map((location) => (
                            <div key={location.id} className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                              <div className="flex items-start justify-between gap-3">
                                <div>
                                  <p className="font-semibold text-slate-800">{location.userName}</p>
                                  <p className="text-xs text-slate-500">{new Date(location.updatedAt).toLocaleString()}</p>
                                </div>
                                <span className="rounded-full bg-sky-100 px-2 py-1 text-xs font-semibold text-sky-800">Live</span>
                              </div>
                              <p className="mt-3 text-sm text-slate-600">
                                {location.latitude.toFixed(5)}, {location.longitude.toFixed(5)}
                              </p>
                              <a
                                href={`https://maps.google.com/?q=${location.latitude},${location.longitude}`}
                                target="_blank"
                                rel="noreferrer"
                                className="mt-3 inline-block text-sm font-semibold text-violet-600 hover:underline"
                              >
                                Open in Google Maps →
                              </a>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </section>
                )}
              </>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
