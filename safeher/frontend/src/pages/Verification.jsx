/**
 * Handles email verification and verification-email resending.
 */
import React, { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import api from "../services/api";

export default function Verification() {
  const [searchParams] = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState(searchParams.get("email") || "");
  const token = searchParams.get("token") || "";
  const isAdminFlow = searchParams.get("admin") === "true";
  const hasToken = Boolean(token);
  const successTone = useMemo(
    () => message.toLowerCase().includes("verified") || message.toLowerCase().includes("sent"),
    [message]
  );

  useEffect(() => {
    if (!token) return;

    let cancelled = false;
    const verifyFromLink = async () => {
      setLoading(true);
      setMessage("");
      try {
        const { data } = await api.get(`/api/auth/verify-email?token=${encodeURIComponent(token)}`);
        if (!cancelled) {
          setMessage(data.message || "Email verified. You can now log in.");
        }
      } catch (err) {
        if (!cancelled) {
          setMessage(err.response?.data?.message || "Invalid or expired verification link. Request a new one.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    verifyFromLink();
    return () => {
      cancelled = true;
    };
  }, [token]);

  const handleResend = async (e) => {
    e.preventDefault();
    if (!email.trim()) {
      setMessage("Enter your email address first.");
      return;
    }
    setLoading(true);
    setMessage("");
    try {
      await api.post("/api/auth/resend-verification", { email: email.trim() });
      setMessage("Verification email sent. Check your inbox.");
    } catch (err) {
      setMessage(err.response?.data?.message || "Could not send. Try again later.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-600 via-fuchsia-600 to-sky-500 flex items-center justify-center px-4 py-10">
      <div className="w-full md:w-[70vw] md:min-w-[50vw] md:min-h-[50vh] max-w-6xl rounded-3xl bg-white border border-slate-200/70 shadow-xl p-8">
        <div className="text-center mb-6">
          <span className="text-5xl" aria-hidden>✅</span>
          <h1 className="text-2xl font-bold text-slate-900 mt-3">Verify your email</h1>
          <p className="text-slate-600 text-sm mt-1">
            {hasToken ? "We are verifying your link now." : "Enter your email to resend the verification link."}
          </p>
        </div>
        {message && (
          <div className={`mb-4 p-3 rounded-xl text-sm ${successTone ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"}`}>
            {message}
          </div>
        )}
        <form onSubmit={handleResend} className="space-y-4">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={isAdminFlow ? "Admin email address" : "Email address"}
            className="w-full rounded-xl border border-slate-200 px-4 py-3 text-slate-700 focus:outline-none focus:ring-2 focus:ring-violet-200 focus:border-violet-400"
          />
          <button type="submit" disabled={loading} className="w-full py-3 rounded-xl bg-violet-600 text-white font-semibold hover:opacity-90 disabled:opacity-60">
            {loading ? (hasToken ? "Verifying..." : "Sending...") : hasToken ? "Send a fresh verification email" : "Resend verification email"}
          </button>
        </form>
        <p className="text-sm text-slate-500 mt-6 text-center">
          <Link to={isAdminFlow ? "/admin/login" : "/login"} className="text-violet-600 font-medium hover:underline">
            Back to login
          </Link>
        </p>
      </div>
    </div>
  );
}
