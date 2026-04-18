/**
 * Shared footer displayed across authenticated sections of the interface.
 */
import React from "react";
import { Link } from "react-router-dom";
import logoMark from "../assets/images/Logo.png";

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200/70 bg-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-slate-500">
        <div className="flex items-center gap-2">
          <img
            src={logoMark}
            alt="SafeHer logo"
            className="w-8 h-8 bg-transparent object-contain mix-blend-darken shrink-0"
          />
          <p>
            <span
              className="text-2xl leading-none text-violet-700 align-middle"
              style={{ fontFamily: '"Monotype Corsiva","Lucida Handwriting",cursive' }}
            >
              SafeHer
            </span>
            <span className="ml-2">© 2026. Built for safety, community, and care.</span>
          </p>
        </div>
        <div className="flex items-center gap-6">
          <Link to="/legal" className="hover:text-violet-600 transition">Privacy</Link>
          <a href="#support" className="hover:text-violet-600 transition">Support</a>
          <Link to="/community-alerts" className="hover:text-violet-600 transition">Community</Link>
        </div>
      </div>
    </footer>
  );
}
