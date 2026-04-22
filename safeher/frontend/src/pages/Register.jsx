import React, { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";
import loginIllustration from "../assets/images/Girl with phone and shield.png";
import logoMark from "../assets/images/Logo.png";

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", confirmPassword: "" });
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const passwordChecks = useMemo(() => {
    const v = form.password;
    return {
      minLength: v.length >= 8,
      hasLower: /[a-z]/.test(v),
      hasUpper: /[A-Z]/.test(v),
      hasNumber: /[0-9]/.test(v),
      hasSpecial: /[^A-Za-z0-9]/.test(v),
    };
  }, [form.password]);

  const strengthMeta = useMemo(() => {
    const passed = Object.values(passwordChecks).filter(Boolean).length;
    if (!form.password) return { label: "Weak", textClass: "text-slate-500" };
    if (passed <= 2) return { label: "Weak", textClass: "text-red-600" };
    if (passed <= 4) return { label: "Medium", textClass: "text-amber-600" };
    return { label: "Strong", textClass: "text-emerald-600" };
  }, [form.password, passwordChecks]);

  const meetsPasswordRequirement = useMemo(() => {
    return (
      passwordChecks.minLength &&
      passwordChecks.hasLower &&
      passwordChecks.hasUpper &&
      passwordChecks.hasNumber
    );
  }, [form.password]);
  const isTypingPassword = form.password.length > 0;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setMessage("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const emailPattern = /^\S+@\S+\.\S+$/;
    if (!form.name || !form.email || !form.password || !form.confirmPassword) {
      setMessage("Please complete all fields.");
      return;
    }
    if (!emailPattern.test(form.email)) {
      setMessage("Please enter a valid email address.");
      return;
    }
    if (!meetsPasswordRequirement) {
      setMessage("Password should contain at least 8 characters and be a mix of uppercase, lowercase, and a number.");
      return;
    }
    if (form.password !== form.confirmPassword) {
      setMessage("Passwords do not match.");
      return;
    }
    setLoading(true);
    setMessage("");
    try {
      const { data } = await api.post("/api/auth/register", {
        name: form.name,
        email: form.email,
        password: form.password,
      });
      setMessage(data.message || "Account created. Please verify your email.");
      setTimeout(() => {
        if (data?.user?.verified) {
          navigate("/login", { replace: true });
          return;
        }
        navigate(`/verify?email=${encodeURIComponent(form.email)}`, { replace: true });
      }, 700);
    } catch (err) {
      const msg = err.response?.data?.message || err.message || "Unable to connect.";
      setMessage(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-violet-600 via-fuchsia-600 to-sky-500 px-4 py-10">
      <div className="w-full max-w-6xl rounded-3xl bg-white shadow-xl border border-slate-200/70 overflow-hidden grid lg:grid-cols-[55%_45%]">
        <div className="bg-gradient-to-br from-violet-600 to-fuchsia-600 text-white p-8 flex flex-col items-center justify-center text-center gap-6">
          <div className="flex items-center gap-3">
            <img
              src={logoMark}
              alt="SafeHer logo"
              className="w-20 h-20 bg-transparent mix-blend-screen"
            />
            <span
              className="text-5xl sm:text-6xl font-bold"
              style={{ fontFamily: '"Monotype Corsiva","Lucida Handwriting",cursive' }}
            >
              SafeHer
            </span>
          </div>
          <img
            src={loginIllustration}
            alt="SafeHer illustration"
            className="w-[80%] max-w-sm h-auto object-contain"
          />
          <div>
            <h1 className="text-3xl sm:text-4xl font-semibold leading-tight">
              Stay Safe.
              <br />
              Stay Strong.
            </h1>
            <p className="text-base sm:text-lg text-white/80 mt-3">
              SafeHer is your companion for safety and quick alerts.
            </p>
          </div>
        </div>
        <div className="bg-white p-6 sm:p-10 flex items-center justify-center">
          <div className="w-full max-w-md rounded-2xl border border-slate-200/70 p-8 shadow-sm">
            <h2 className="text-2xl font-semibold text-slate-900 mb-2">Create Your Account</h2>
            <p className="text-slate-500 text-sm mb-5">Be part of a safer tomorrow.</p>
            {message && (
              <div className={`mb-4 p-3 rounded-xl text-sm ${message.includes("created") ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"}`}>
                {message}
              </div>
            )}
            <form onSubmit={handleSubmit} className="space-y-3" noValidate>
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Full Name"
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-200 focus:border-violet-400"
              />
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="Email Address"
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-200 focus:border-violet-400"
              />
              <div>
                <input
                  type="password"
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Password"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-200 focus:border-violet-400"
                />
                {isTypingPassword && (
                  <>
                    <p className={`text-xs mt-1 ${strengthMeta.textClass}`}>
                      Password strength: {strengthMeta.label}
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                      Password should contain at least 8 characters and be a mix of uppercase, lowercase, and a number.
                    </p>
                  </>
                )}
              </div>
              <input
                type="password"
                name="confirmPassword"
                value={form.confirmPassword}
                onChange={handleChange}
                placeholder="Confirm Password"
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-200 focus:border-violet-400"
              />
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl py-3 text-white text-sm font-semibold bg-gradient-to-r from-violet-600 to-fuchsia-500 shadow-md hover:opacity-90 transition disabled:opacity-60"
              >
                {loading ? "Creating account..." : "Sign Up for Safety"}
              </button>
            </form>
            <p className="text-sm text-slate-500 mt-4 text-center">
              Already have an account? <Link to="/login" className="text-violet-600 font-semibold hover:underline">Login</Link>
            </p>
            <p className="text-sm text-slate-500 mt-2 text-center">
              Creating an admin account? <Link to="/admin/register" className="text-slate-800 font-semibold hover:underline">Go to admin sign up</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
