import React, { useContext, useState } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { AuthContext } from "../context/AuthContext";
import api from "../services/api";

export default function Settings() {
  const { user, logout } = useContext(AuthContext);
  const [notifications, setNotifications] = useState(true);
  const [locationAccuracy, setLocationAccuracy] = useState("high");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const handleSave = async () => {
    setSaving(true);
    setMessage("");
    try {
      await api.patch("/api/users/settings", { notifications, locationAccuracy });
      setMessage("Settings saved.");
    } catch (err) {
      setMessage(err.response?.data?.message || "Could not save. Try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-600 via-fuchsia-600 to-sky-500 text-slate-900 flex flex-col">
      <Navbar />
      <main className="w-[92vw] md:w-[70vw] max-w-6xl mx-auto px-4 sm:px-6 py-8 flex-1 flex items-center justify-center">
        <div className="rounded-3xl bg-white border border-slate-200/70 shadow-sm overflow-hidden md:min-w-[50vw] md:min-h-[50vh]">
          <div className="bg-gradient-to-r from-violet-600 to-fuchsia-500 p-6 text-white">
            <h1 className="text-2xl font-bold">Settings</h1>
            <p className="text-white/90 text-sm mt-1">Manage notifications and privacy.</p>
          </div>
          <div className="p-6 space-y-6">
            {message && <div className={`p-3 rounded-xl text-sm ${message.includes("saved") ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>{message}</div>}
            <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 border border-slate-200/70">
              <div>
                <p className="font-medium text-slate-800">Push notifications</p>
                <p className="text-sm text-slate-500">Alerts and SOS updates</p>
              </div>
              <input type="checkbox" checked={notifications} onChange={(e) => setNotifications(e.target.checked)} className="rounded border-slate-300 text-violet-600" />
            </div>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/70">
              <p className="font-medium text-slate-800 mb-2">Location accuracy</p>
              <select value={locationAccuracy} onChange={(e) => setLocationAccuracy(e.target.value)} className="w-full rounded-lg border border-slate-200 px-4 py-2 text-slate-700">
                <option value="high">High (GPS)</option>
                <option value="medium">Medium</option>
                <option value="low">Low (battery save)</option>
              </select>
            </div>
            <button type="button" onClick={handleSave} disabled={saving} className="w-full py-3 rounded-xl bg-violet-600 text-white font-semibold hover:opacity-90 disabled:opacity-60">
              {saving ? "Saving..." : "Save settings"}
            </button>
            <hr className="border-slate-200" />
            <p className="text-sm text-slate-500">Logged in as {user?.email || "—"}</p>
            <button type="button" onClick={logout} className="w-full py-3 rounded-xl border border-slate-200 text-slate-600 font-medium hover:bg-slate-50">Log out</button>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
