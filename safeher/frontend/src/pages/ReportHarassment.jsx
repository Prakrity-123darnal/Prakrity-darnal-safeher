import React, { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import api from "../services/api";

export default function ReportHarassment() {
  const [form, setForm] = useState({
    type: "verbal",
    location: "",
    description: "",
    when: "",
    anonymous: true,
    latitude: null,
    longitude: null,
  });
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [locationStatus, setLocationStatus] = useState("Attach current map location if available");

  useEffect(() => {
    if (!navigator.geolocation) {
      setLocationStatus("Browser location is unavailable. You can still type the place manually.");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setForm((prev) => ({
          ...prev,
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
        }));
        setLocationStatus("Current map coordinates attached to your report.");
      },
      () => {
        setLocationStatus("Location permission not granted. You can still type the place manually.");
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.description.trim()) {
      setError("Please describe what happened.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      await api.post("/api/reports", form);
      setSent(true);
    } catch (err) {
      setError(err.response?.data?.message || "Report could not be submitted. Try again or save a draft.");
    } finally {
      setLoading(false);
    }
  };

  if (sent) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-violet-600 via-fuchsia-600 to-sky-500 flex flex-col">
        <Navbar />
        <main className="w-[92vw] md:w-[70vw] max-w-6xl mx-auto px-4 py-12 flex-1 flex flex-col items-center justify-center text-center">
          <div className="rounded-full w-20 h-20 bg-emerald-100 text-emerald-600 flex items-center justify-center text-4xl mb-4">✓</div>
          <h1 className="text-xl font-bold text-slate-900">Report submitted</h1>
          <p className="text-slate-600 mt-2">Thank you. Your report helps make our community safer. You can view it in History.</p>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-600 via-fuchsia-600 to-sky-500 text-slate-900 flex flex-col">
      <Navbar />
      <main className="w-[92vw] md:w-[70vw] max-w-6xl mx-auto px-4 sm:px-6 py-8 flex-1 flex items-center justify-center">
        <div className="rounded-3xl bg-white border border-slate-200/70 shadow-sm overflow-hidden md:min-w-[50vw] md:min-h-[50vh]">
          <div className="bg-gradient-to-r from-violet-600 to-fuchsia-500 p-6 text-white">
            <h1 className="text-2xl font-bold">Report Harassment</h1>
            <p className="text-white/90 text-sm mt-1">Your report is anonymous by default. It helps others stay safe.</p>
          </div>
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            {error && <div className="p-3 rounded-xl bg-red-50 text-red-700 text-sm">{error}</div>}
            <label className="block">
              <span className="text-sm font-medium text-slate-700">Type</span>
              <select name="type" value={form.type} onChange={handleChange} className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-3">
                <option value="verbal">Verbal harassment</option>
                <option value="physical">Physical</option>
                <option value="stalking">Stalking</option>
                <option value="other">Other</option>
              </select>
            </label>
            <label className="block">
              <span className="text-sm font-medium text-slate-700">Approximate location (optional)</span>
              <input type="text" name="location" value={form.location} onChange={handleChange} placeholder="e.g. Street name, landmark" className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-3" />
              <p className="mt-1 text-xs text-slate-500">{locationStatus}</p>
            </label>
            <label className="block">
              <span className="text-sm font-medium text-slate-700">When (optional)</span>
              <input type="text" name="when" value={form.when} onChange={handleChange} placeholder="e.g. Today around 6 PM" className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-3" />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-slate-700">What happened *</span>
              <textarea name="description" value={form.description} onChange={handleChange} rows={4} placeholder="Describe the incident. Your identity will not be shared." className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-3 resize-none" required />
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" name="anonymous" checked={form.anonymous} onChange={handleChange} className="rounded border-slate-300 text-violet-600" />
              <span className="text-sm text-slate-700">Submit anonymously</span>
            </label>
            <button type="submit" disabled={loading} className="w-full py-3 rounded-xl bg-violet-600 text-white font-semibold hover:opacity-90 disabled:opacity-60">
              {loading ? "Submitting..." : "Submit report"}
            </button>
          </form>
        </div>
      </main>
      <Footer />
    </div>
  );
}
