/**
 * Defines the complete client-side routing table for the application.
 * Public, protected and administrator-only routes are organized here.
 */
import { Route, Routes } from "react-router-dom";
import ProtectedRoute from "../components/ProtectedRoute";
import AdminRoute from "../components/AdminRoute";
import Login from "../pages/Login";
import Register from "../pages/Register";
import AdminLogin from "../pages/AdminLogin";
import AdminRegister from "../pages/AdminRegister";
import Dashboard from "../pages/Dashboard";
import SOS from "../pages/SOS";
import LocationSharing from "../pages/LocationSharing";
import SafetyMap from "../pages/SafetyMap";
import TrustedContacts from "../pages/TrustedContacts";
import ReportHarassment from "../pages/ReportHarassment";
import CommunityAlerts from "../pages/CommunityAlerts";
import Resources from "../pages/Resources";
import Legal from "../pages/Legal";
import Profile from "../pages/Profile";
import History from "../pages/History";
import Notifications from "../pages/Notifications";
import Settings from "../pages/Settings";
import AdminDashboard from "../pages/AdminDashboard";
import Verification from "../pages/Verification";
import EmergencyServices from "../pages/EmergencyServices";
import FakeCall from "../pages/FakeCall";

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public authentication routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route path="/admin/register" element={<AdminRegister />} />
      {/* Protected user routes */}
      <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      <Route path="/sos" element={<ProtectedRoute><SOS /></ProtectedRoute>} />
      <Route path="/fake-call" element={<ProtectedRoute><FakeCall /></ProtectedRoute>} />
      <Route path="/location-sharing" element={<ProtectedRoute><LocationSharing /></ProtectedRoute>} />
      <Route path="/safety-map" element={<ProtectedRoute><SafetyMap /></ProtectedRoute>} />
      <Route path="/trusted-contacts" element={<ProtectedRoute><TrustedContacts /></ProtectedRoute>} />
      <Route path="/report-harassment" element={<ProtectedRoute><ReportHarassment /></ProtectedRoute>} />
      <Route path="/community-alerts" element={<ProtectedRoute><CommunityAlerts /></ProtectedRoute>} />
      <Route path="/resources" element={<ProtectedRoute><Resources /></ProtectedRoute>} />
      <Route path="/legal" element={<ProtectedRoute><Legal /></ProtectedRoute>} />
      <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
      <Route path="/history" element={<ProtectedRoute><History /></ProtectedRoute>} />
      <Route path="/notifications" element={<ProtectedRoute><Notifications /></ProtectedRoute>} />
      <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
      {/* Protected administrator route */}
      <Route path="/admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
      {/* Shared verification route */}
      <Route path="/verify" element={<Verification />} />
      <Route path="/emergency-services" element={<ProtectedRoute><EmergencyServices /></ProtectedRoute>} />
    </Routes>
  );
}
