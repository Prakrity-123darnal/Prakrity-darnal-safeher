/**
 * Renders the standard user login page and submits credentials
 * to the backend authentication endpoint.
 */
import React, { useContext, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import api from "../services/api";
import loginIllustration from "../assets/images/Girl with phone and shield.png";
import logoMark from "../assets/images/Logo.png";

function Login() {
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const emailPattern = /^\S+@\S+\.\S+$/;
    if (!email || !password) {
      setMessage("Please enter your email and password.");
      return;
    }
    if (!emailPattern.test(email)) {
      setMessage("Please enter a valid email address.");
      return;
    }
    try {
      setLoading(true);
      setMessage("");

      const { data } = await api.post("/api/auth/login", { email, password });
      login({ user: data.user, token: data.token });
      setMessage("Welcome back! Redirecting to your dashboard...");
      setTimeout(() => navigate("/"), 600);
    } catch (error) {
      const apiMessage = error?.response?.data?.message;
      const requiresVerification = error?.response?.data?.requiresVerification;
      const verificationEmail = error?.response?.data?.email || email;
      if (requiresVerification) {
        setMessage(apiMessage || "Please verify your email before logging in.");
        setTimeout(() => navigate(`/verify?email=${encodeURIComponent(verificationEmail)}`, { replace: true }), 900);
        return;
      }
      setMessage(apiMessage || error.message || "Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-violet-600 via-fuchsia-600 to-sky-500 px-4 py-10">
      <div className="w-full max-w-6xl rounded-3xl bg-white shadow-lg border border-slate-200/70 overflow-hidden grid lg:grid-cols-[55%_45%]">
        {/* Left Panel */}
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

        {/* Right Panel - Login Form */}
        <div className="bg-white p-6 sm:p-10 flex items-center justify-center">
          <div className="w-full max-w-lg rounded-2xl bg-white border border-slate-200/70 p-8 shadow-sm">
            <h2 className="text-3xl font-semibold text-slate-900 mb-6 text-center">
              Login
            </h2>

            {message && (
              <div className="mb-4 p-3 rounded-xl bg-violet-50 text-violet-700 text-sm">
                {message}
              </div>
            )}

            <form
              onSubmit={handleSubmit}
              onInvalid={(event) => event.preventDefault()}
              className="space-y-4"
              noValidate
            >
              <input
                type="text"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="Email address"
                className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-violet-200"
              />
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Password"
                className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-violet-200"
              />

              <div className="flex items-center justify-between text-sm text-slate-500">
                <label className="flex items-center gap-2">
                  <input type="checkbox" className="rounded border-gray-300" />
                  Remember me
                </label>
                <button className="text-violet-600 font-medium" type="button">
                  Forgot password?
                </button>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-lg py-3 text-white text-sm font-semibold bg-gradient-to-r from-violet-600 to-fuchsia-500 shadow-md hover:opacity-90 transition disabled:opacity-60"
              >
                {loading ? "Signing in..." : "Login"}
              </button>
            </form>

            <div className="flex items-center gap-3 my-5 text-xs text-slate-400">
              <span className="h-px bg-gray-200 flex-1 flex items-center justify-center" />
              or
              <span className="h-px bg-gray-200 flex-1 flex items-center justify-center" />
            </div>

            <div className="space-y-3">
              <button
                type="button"
                onClick={() => alert("Google sign-in is not enabled in the current project configuration.")}
                className="w-full rounded-lg border border-slate-200 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition flex items-center justify-center gap-2"
              >
                <svg viewBox="0 0 48 48" className="w-5 h-5 shrink-0" aria-hidden="true">
                  <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.2 29.3 35 24 35c-6.1 0-11-4.9-11-11s4.9-11 11-11c2.7 0 5.2 1 7.1 2.7l5.7-5.7C33.1 7.1 28.8 5 24 5 13.5 5 5 13.5 5 24s8.5 19 19 19c10.5 0 19-8.5 19-19 0-1.3-.1-2.2-.4-3.5z" />
                  <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 16 19 13 24 13c2.7 0 5.2 1 7.1 2.7l5.7-5.7C33.1 7.1 28.8 5 24 5c-7.3 0-13.6 4.1-17.7 9.7z" />
                  <path fill="#4CAF50" d="M24 43c4.9 0 9.3-1.9 12.6-5l-5.8-4.9c-2 1.4-4.6 2.2-6.8 2.2-5.3 0-9.7-2.9-11.4-7.2l-6.5 5C10.4 39 16.7 43 24 43z" />
                  <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-1.1 3-3.5 5.4-6.7 6.7l5.8 4.9C37.8 36.7 43 32 43 24c0-1.3-.1-2.2-.4-3.5z" />
                </svg>
                Continue with Google
              </button>
              <button
                type="button"
                onClick={() => alert("Apple sign-in is not enabled in the current project configuration.")}
                className="w-full rounded-lg bg-black py-2.5 text-sm font-semibold text-white hover:opacity-90 transition flex items-center justify-center gap-2"
              >
                <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0" fill="currentColor" aria-hidden="true">
                  <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
                </svg>
                Continue with Apple
              </button>
            </div>

            <p className="text-sm text-slate-500 mt-5 text-center">
              Don&apos;t have an account?{" "}
              <Link to="/register" className="text-violet-600 font-semibold">
                Sign Up
              </Link>
            </p>
            <p className="text-sm text-slate-500 mt-2 text-center">
              Admin account?{" "}
              <Link to="/admin/login" className="text-slate-800 font-semibold">
                Use admin login
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
