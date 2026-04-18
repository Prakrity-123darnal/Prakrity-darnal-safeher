/**
 * Renders the administrator login page for privileged access.
 */
import React, { useContext, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import api from "../services/api";
import loginIllustration from "../assets/images/Girl with phone and shield.png";
import logoMark from "../assets/images/Logo.png";

export default function AdminLogin() {
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!email || !password) {
      setMessage("Please enter your admin email and password.");
      return;
    }

    try {
      setLoading(true);
      setMessage("");
      const { data } = await api.post("/api/auth/admin/login", { email, password });
      login({ user: data.user, token: data.token });
      setMessage("Admin access granted. Redirecting...");
      setTimeout(() => navigate("/admin", { replace: true }), 500);
    } catch (error) {
      const apiMessage = error?.response?.data?.message;
      const requiresVerification = error?.response?.data?.requiresVerification;
      const verificationEmail = error?.response?.data?.email || email;
      if (requiresVerification) {
        setMessage(apiMessage || "Please verify your admin email before logging in.");
        setTimeout(() => navigate(`/verify?email=${encodeURIComponent(verificationEmail)}&admin=true`, { replace: true }), 900);
        return;
      }
      setMessage(apiMessage || error.message || "Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-950 via-slate-800 to-cyan-800 px-4 py-10">
      <div className="w-full max-w-6xl rounded-3xl bg-white shadow-lg border border-slate-200/70 overflow-hidden grid lg:grid-cols-[55%_45%]">
        <div className="bg-gradient-to-br from-slate-950 via-slate-800 to-cyan-800 text-white p-8 flex flex-col items-center justify-center text-center gap-6">
          <div className="flex items-center gap-3">
            <img src={logoMark} alt="SafeHer logo" className="w-20 h-20 bg-transparent mix-blend-screen" />
            <span className="text-5xl sm:text-6xl font-bold" style={{ fontFamily: '"Monotype Corsiva","Lucida Handwriting",cursive' }}>
              SafeHer
            </span>
          </div>
          <img src={loginIllustration} alt="SafeHer illustration" className="w-[80%] max-w-sm h-auto object-contain" />
          <div>
            <h1 className="text-3xl sm:text-4xl font-semibold leading-tight">Admin Control Center</h1>
            <p className="text-base sm:text-lg text-white/80 mt-3">Separate admin access for reports, monitoring, and oversight.</p>
          </div>
        </div>

        <div className="bg-white p-6 sm:p-10 flex items-center justify-center">
          <div className="w-full max-w-lg rounded-2xl bg-white border border-slate-200/70 p-8 shadow-sm">
            <h2 className="text-3xl font-semibold text-slate-900 mb-2 text-center">Admin Login</h2>
            <p className="text-sm text-slate-500 text-center mb-6">Only approved admin accounts can continue.</p>
            {message && <div className="mb-4 p-3 rounded-xl bg-cyan-50 text-cyan-800 text-sm">{message}</div>}
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="Admin email address"
                className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-cyan-200"
              />
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Password"
                className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-cyan-200"
              />
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-lg py-3 text-white text-sm font-semibold bg-gradient-to-r from-slate-900 to-cyan-700 shadow-md hover:opacity-90 transition disabled:opacity-60"
              >
                {loading ? "Signing in..." : "Enter Admin Dashboard"}
              </button>
            </form>

            <p className="text-sm text-slate-500 mt-5 text-center">
              Need an admin account?{" "}
              <Link to="/admin/register" className="text-cyan-700 font-semibold">
                Admin Sign Up
              </Link>
            </p>
            <p className="text-sm text-slate-500 mt-2 text-center">
              Regular user?{" "}
              <Link to="/login" className="text-violet-600 font-semibold">
                Go to user login
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
