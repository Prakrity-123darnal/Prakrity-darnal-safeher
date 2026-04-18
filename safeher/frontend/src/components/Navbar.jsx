/**
 * Shared navigation bar used across authenticated screens.
 * It adapts the visible navigation options according to the user role.
 */
import React, { useContext, useMemo, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import logoMark from "../assets/images/Logo.png";
import { AuthContext } from "../context/AuthContext";

const navItems = [
  { label: "Dashboard", to: "/", icon: "🏠" },
  { label: "SOS", to: "/sos", icon: "🛡️" },
  { label: "Fake Call", to: "/fake-call", icon: "📞" },
  { label: "Map", to: "/safety-map", icon: "🗺️" },
  { label: "Alerts", to: "/community-alerts", icon: "🔔" },
  { label: "Legal", to: "/legal", icon: "⚖️" },
  { label: "Services", to: "/emergency-services", icon: "🚨" },
  { label: "Verify", to: "/verify", icon: "✅" },
  { label: "Admin", to: "/admin", icon: "🛠️", adminOnly: true },
  { label: "Profile", to: "/profile", icon: "👤" },
];

export default function Navbar() {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  // Maps route paths to readable page titles shown beside the logo.
  const pageTitle = useMemo(() => {
    const titles = {
      "/": "Dashboard",
      "/sos": "SOS",
      "/fake-call": "Fake Call",
      "/safety-map": "Safety Map",
      "/community-alerts": "Community Alerts",
      "/legal": "Legal",
      "/emergency-services": "Emergency Services",
      "/verify": "Verification",
      "/admin": "Admin Dashboard",
      "/profile": "Profile",
      "/location-sharing": "Location Sharing",
      "/trusted-contacts": "Trusted Contacts",
      "/report-harassment": "Report Harassment",
      "/resources": "Resources",
      "/history": "History",
      "/notifications": "Notifications",
      "/settings": "Settings",
    };
    return titles[location.pathname] || "SafeHer";
  }, [location.pathname]);

  // Limits navigation options according to the authenticated user role.
  const visibleNavItems = useMemo(() => {
    if (user?.isAdmin) {
      return navItems.filter((item) => item.to === "/admin");
    }
    return navItems.filter((item) => !item.adminOnly);
  }, [user?.isAdmin]);

  return (
    <nav className="w-full bg-white/90 backdrop-blur border-b border-slate-200/70 sticky top-0 z-30 shadow-sm">
      <div className="max-w-screen-2xl mx-auto px-6 sm:px-8 py-5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 whitespace-nowrap">
          <img
            src={logoMark}
            alt="SafeHer logo"
            className="w-11 h-11 bg-transparent object-contain mix-blend-darken shrink-0"
          />
          <span className="text-xl sm:text-2xl font-semibold text-slate-800 leading-none whitespace-nowrap">
            {pageTitle}
          </span>
        </div>

        <div className="hidden md:flex items-center gap-2">
          {visibleNavItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) =>
                `inline-flex items-center gap-1 whitespace-nowrap px-4 py-2.5 rounded-lg text-[1.05rem] font-semibold transition ${isActive ? "bg-violet-100 text-violet-700" : "text-slate-600 hover:bg-slate-100 hover:text-violet-600"}`
              }
            >
              <span>{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => navigate("/emergency-services")}
            className="hidden sm:inline-flex whitespace-nowrap px-6 py-3 rounded-2xl bg-gradient-to-r from-violet-600 to-fuchsia-500 text-white text-base font-semibold shadow-md hover:opacity-90 transition"
          >
            Get Help
          </button>
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            className="md:hidden p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
            aria-label="Toggle menu"
          >
            {menuOpen ? "✕" : "☰"}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-3 flex flex-col gap-1">
          {visibleNavItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) =>
                `px-4 py-3 rounded-lg text-sm font-medium ${isActive ? "bg-violet-100 text-violet-700" : "text-slate-600"}`
              }
            >
              {item.icon} {item.label}
            </NavLink>
          ))}
          <button
            type="button"
            onClick={() => { setMenuOpen(false); navigate("/emergency-services"); }}
            className="mt-2 px-4 py-3 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-500 text-white text-sm font-semibold text-left"
          >
            Get Help
          </button>
        </div>
      )}
    </nav>
  );
}
