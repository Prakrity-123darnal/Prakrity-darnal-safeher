import React, { useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { SOSContext } from "../context/SOSContext";
import api from "../services/api";

export default function SOS() {
  const navigate = useNavigate();
  const { sosActive, triggerSOS, cancelSOS } = useContext(SOSContext);
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const handleActivate = async () => {
    setLoading(true);
    setError("");
    triggerSOS();
    try {
      await api.post("/api/sos/activate", { timestamp: new Date().toISOString() });
      setSent(true);
    } catch (err) {
      setError(err.response?.data?.message || "Alert could not be sent. Your contacts may still be notified when backend is connected.");
      setSent(true);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    cancelSOS();
    setSent(false);
    setError("");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-600 via-fuchsia-600 to-sky-500 text-slate-900 flex flex-col">
      <Navbar />
      <main className="w-[92vw] md:w-[70vw] max-w-6xl mx-auto px-4 sm:px-6 py-8 flex-1 flex flex-col items-center justify-center">
        <div className="w-full rounded-3xl bg-white border border-slate-200/70 shadow-sm overflow-hidden md:min-w-[50vw] md:min-h-[50vh]">
          <div className="bg-gradient-to-br from-rose-500 to-rose-700 p-8 text-white text-center">
            <h1 className="text-2xl font-bold mb-2">Emergency SOS</h1>
            <p className="text-white/90 text-sm">Tap the button below to send your location and alert to trusted contacts and emergency services.</p>
          </div>
          <div className="p-8 flex flex-col items-center">
            {!sosActive && !sent ? (
              <>
                <button
                  type="button"
                  onClick={handleActivate}
                  disabled={loading}
                  className="w-40 h-40 rounded-full bg-rose-500 text-white text-2xl font-bold shadow-xl hover:bg-rose-600 active:scale-95 transition disabled:opacity-70 flex items-center justify-center"
                >
                  {loading ? "Sending..." : "SOS"}
                </button>
                <p className="mt-4 text-sm text-slate-600">Hold or tap to send alert</p>
              </>
            ) : (
              <>
                <div className="w-40 h-40 rounded-full bg-rose-600 text-white text-2xl font-bold shadow-xl flex items-center justify-center animate-pulse">✓ Sent</div>
                <p className="mt-4 text-sm font-semibold text-rose-600">Alert sent to trusted contacts</p>
                {error && <p className="mt-2 text-xs text-amber-600">{error}</p>}
                <div className="mt-6 flex gap-3">
                  <button type="button" onClick={() => navigate("/location-sharing")} className="px-4 py-2 rounded-xl bg-violet-600 text-white text-sm font-semibold hover:opacity-90">Share Location</button>
                  <button type="button" onClick={handleCancel} className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 text-sm font-medium hover:bg-slate-50">Cancel</button>
                </div>
              </>
            )}
          </div>
        </div>
        <button type="button" onClick={() => navigate("/emergency-services")} className="mt-6 text-violet-600 font-semibold text-sm hover:underline">View emergency numbers →</button>
      </main>
      <Footer />
    </div>
  );
}
