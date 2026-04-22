/**
 * Renders the administrator registration page used for approved
 * administrative accounts.
 */
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";
import loginIllustration from "../assets/images/Girl with phone and shield.png";
import logoMark from "../assets/images/Logo.png";

export default function AdminRegister() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", confirmPassword: "" });
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setMessage("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!form.name || !form.email || !form.password || !form.confirmPassword) {
      setMessage("Please complete all fields.");
      return;
    }
    if (form.password.length < 8) {
      setMessage("Password must be at least 8 characters.");
      return;
    }
    if (form.password !== form.confirmPassword) {
      setMessage("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);
      setMessage("");
      const { data } = await api.post("/api/auth/admin/register", {
        name: form.name,
        email: form.email,
        password: form.password,
      });
      setMessage(data.message || "Admin account created. Please verify your email.");
      setTimeout(() => {
        if (data?.user?.verified) {
          navigate("/admin/login", { replace: true });
          return;
        }
        navigate(`/verify?email=${encodeURIComponent(form.email)}&admin=true`, { replace: true });
      }, 700);
    } catch (error) {
      setMessage(error?.response?.data?.message || error.message || "Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-950 via-slate-800 to-cyan-800 px-4 py-10">
      <div className="w-full max-w-6xl rounded-3xl bg-white shadow-xl border border-slate-200/70 overflow-hidden grid lg:grid-cols-[55%_45%]">
        <div className="bg-gradient-to-br from-slate-950 via-slate-800 to-cyan-800 text-white p-8 flex flex-col items-center justify-center text-center gap-6">
          <div className="flex items-center gap-3">
            <img src={logoMark} alt="SafeHer logo" className="w-20 h-20 bg-transparent mix-blend-screen" />
            <span className="text-5xl sm:text-6xl font-bold" style={{ fontFamily: '"Monotype Corsiva","Lucida Handwriting",cursive' }}>
              SafeHer
            </span>
          </div>
          <img src={loginIllustration} alt="SafeHer illustration" className="w-[80%] max-w-sm h-auto object-contain" />
          <div>
            <h1 className="text-3xl sm:text-4xl font-semibold leading-tight">Create Admin Access</h1>
            <p className="text-base sm:text-lg text-white/80 mt-3">Admin registration is isolated from the public user portal.</p>
          </div>
        </div>

        <div className="bg-white p-6 sm:p-10 flex items-center justify-center">
          <div className="w-full max-w-md rounded-2xl border border-slate-200/70 p-8 shadow-sm">
            <h2 className="text-2xl font-semibold text-slate-900 mb-2">Admin Sign Up</h2>
            <p className="text-slate-500 text-sm mb-5">Use the approved admin email only.</p>
            {message && <div className="mb-4 p-3 rounded-xl bg-cyan-50 text-cyan-800 text-sm">{message}</div>}
            <form onSubmit={handleSubmit} className="space-y-3" noValidate>
              <input type="text" name="name" value={form.name} onChange={handleChange} placeholder="Full Name" className="w-full rounded-xl border border-slate-200 px-4 py-3 text-slate-700 focus:outline-none focus:ring-2 focus:ring-cyan-200" />
              <input type="email" name="email" value={form.email} onChange={handleChange} placeholder="Admin Email Address" className="w-full rounded-xl border border-slate-200 px-4 py-3 text-slate-700 focus:outline-none focus:ring-2 focus:ring-cyan-200" />
              <input type="password" name="password" value={form.password} onChange={handleChange} placeholder="Password" className="w-full rounded-xl border border-slate-200 px-4 py-3 text-slate-700 focus:outline-none focus:ring-2 focus:ring-cyan-200" />
              <input type="password" name="confirmPassword" value={form.confirmPassword} onChange={handleChange} placeholder="Confirm Password" className="w-full rounded-xl border border-slate-200 px-4 py-3 text-slate-700 focus:outline-none focus:ring-2 focus:ring-cyan-200" />
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl py-3 text-white text-sm font-semibold bg-gradient-to-r from-slate-900 to-cyan-700 shadow-md hover:opacity-90 transition disabled:opacity-60"
              >
                {loading ? "Creating account..." : "Create Admin Account"}
              </button>
            </form>
            <p className="text-sm text-slate-500 mt-4 text-center">
              Already have an admin account?{" "}
              <Link to="/admin/login" className="text-cyan-700 font-semibold hover:underline">
                Admin Login
              </Link>
            </p>
            <p className="text-sm text-slate-500 mt-2 text-center">
              Regular user?{" "}
              <Link to="/register" className="text-violet-600 font-semibold hover:underline">
                User Sign Up
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
