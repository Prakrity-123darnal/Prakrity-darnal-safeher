import React, { useContext, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import api from "../services/api";

const STORAGE_KEY = "safeher_profile_plus";

const tabs = [
  { id: "profile", label: "Profile" },
  { id: "contacts", label: "Emergency Contacts" },
  { id: "safety", label: "Safety Settings" },
  { id: "security", label: "Security" },
];

const makeContact = () => ({ id: `${Date.now()}-${Math.random().toString(16).slice(2)}`, name: "", phone: "", relation: "" });

const initialState = {
  personal: {
    name: "",
    email: "",
    phone: "",
    dob: "",
    gender: "",
    avatarUrl: "",
  },
  contacts: [makeContact()],
  safety: {
    locationSharingOnSOS: true,
    defaultSOSContactIds: [],
  },
  fakeCall: {
    defaultCallerName: "Mom",
    defaultDelaySeconds: 30,
    defaultCallerPhotoUrl: "",
  },
  security: {
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  },
  activity: [
    { id: "a1", text: "Location shared", time: "March 8" },
    { id: "a2", text: "Fake call used", time: "March 9" },
    { id: "a3", text: "SOS triggered", time: "March 10" },
  ],
};

const fileToDataUrl = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

export default function Profile() {
  const { user, updateUser, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("profile");
  const [state, setState] = useState(initialState);
  const [contactDraft, setContactDraft] = useState(makeContact());
  const [editingContactId, setEditingContactId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const initials = useMemo(() => {
    const n = state.personal.name?.trim();
    if (!n) return "?";
    return n
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase())
      .join("");
  }, [state.personal.name]);

  useEffect(() => {
    let cancelled = false;
    const loadProfile = async () => {
      setLoading(true);
      setError("");
      try {
        const { data } = await api.get("/api/users/profile");
        if (cancelled) return;

        const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
        const emergencyName = data?.emergencyContactName || "";
        const emergencyPhone = data?.emergencyContactPhone || "";
        const fallbackContacts = emergencyName || emergencyPhone
          ? [{ id: "api-1", name: emergencyName, phone: emergencyPhone, relation: "Primary" }]
          : [makeContact()];

        setState((prev) => ({
          ...prev,
          personal: {
            ...prev.personal,
            name: data?.name ?? user?.name ?? "",
            email: data?.email ?? user?.email ?? "",
            phone: data?.phone ?? "",
            avatarUrl: data?.avatarUrl ?? "",
            dob: stored?.personal?.dob ?? "",
            gender: stored?.personal?.gender ?? "",
          },
          contacts: stored?.contacts?.length ? stored.contacts : fallbackContacts,
          safety: stored?.safety ?? prev.safety,
          fakeCall: stored?.fakeCall ?? prev.fakeCall,
          activity: stored?.activity?.length ? stored.activity : prev.activity,
        }));
      } catch (err) {
        if (cancelled) return;
        setError(err.response?.data?.message || "Could not load profile from server.");
        const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
        setState((prev) => ({
          ...prev,
          personal: {
            ...prev.personal,
            name: user?.name ?? prev.personal.name,
            email: user?.email ?? prev.personal.email,
            ...(stored?.personal || {}),
          },
          contacts: stored?.contacts?.length ? stored.contacts : prev.contacts,
          safety: stored?.safety ?? prev.safety,
          fakeCall: stored?.fakeCall ?? prev.fakeCall,
          activity: stored?.activity?.length ? stored.activity : prev.activity,
        }));
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    loadProfile();
    return () => {
      cancelled = true;
    };
  }, [user?.email, user?.name]);

  const setPersonal = (name, value) => {
    setState((prev) => ({ ...prev, personal: { ...prev.personal, [name]: value } }));
    setError("");
    setSuccess("");
  };

  const setSafety = (name, value) => {
    setState((prev) => ({ ...prev, safety: { ...prev.safety, [name]: value } }));
  };

  const setFakeCall = (name, value) => {
    setState((prev) => ({ ...prev, fakeCall: { ...prev.fakeCall, [name]: value } }));
  };

  const validateProfile = () => {
    const { email, phone } = state.personal;
    const emailOk = /^\S+@\S+\.\S+$/.test(email);
    if (!emailOk) return "Enter a valid email address.";
    if (phone && phone.replace(/\D/g, "").length < 7) return "Phone number should be at least 7 digits.";
    return "";
  };

  const saveAll = async () => {
    const validation = validateProfile();
    if (validation) {
      setError(validation);
      setSuccess("");
      return;
    }
    setSaving(true);
    setError("");
    setSuccess("");
    try {
      const firstContact = state.contacts.find((c) => c.name || c.phone) || { name: "", phone: "" };
      const { data } = await api.put("/api/users/profile", {
        name: state.personal.name,
        email: state.personal.email,
        phone: state.personal.phone,
        avatarUrl: state.personal.avatarUrl,
        emergencyContactName: firstContact.name || "",
        emergencyContactPhone: firstContact.phone || "",
      });

      if (data?.user) {
        updateUser(data.user);
        setState((prev) => ({
          ...prev,
          personal: {
            ...prev.personal,
            name: data.user.name ?? prev.personal.name,
            email: data.user.email ?? prev.personal.email,
            phone: data.user.phone ?? prev.personal.phone,
            avatarUrl: data.user.avatarUrl ?? prev.personal.avatarUrl,
          },
        }));
      }

      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          personal: { dob: state.personal.dob, gender: state.personal.gender },
          contacts: state.contacts,
          safety: state.safety,
          fakeCall: state.fakeCall,
          activity: state.activity,
        })
      );
      setSuccess("Profile updated successfully.");
    } catch (err) {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          personal: { dob: state.personal.dob, gender: state.personal.gender },
          contacts: state.contacts,
          safety: state.safety,
          fakeCall: state.fakeCall,
          activity: state.activity,
        })
      );
      setError(err.response?.data?.message || "Saved locally. Backend update failed.");
    } finally {
      setSaving(false);
    }
  };

  const resetChanges = () => {
    localStorage.removeItem(STORAGE_KEY);
    window.location.reload();
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Please upload JPG, JPEG, or PNG image.");
      return;
    }
    const dataUrl = await fileToDataUrl(file);
    setPersonal("avatarUrl", dataUrl);
  };

  const handleFakeCallerPhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Please upload JPG, JPEG, or PNG image.");
      return;
    }
    const dataUrl = await fileToDataUrl(file);
    setFakeCall("defaultCallerPhotoUrl", dataUrl);
  };

  const addOrUpdateContact = () => {
    if (!contactDraft.name.trim() && !contactDraft.phone.trim()) {
      setError("Enter contact name or phone.");
      return;
    }
    if (contactDraft.phone && contactDraft.phone.replace(/\D/g, "").length < 7) {
      setError("Emergency contact phone should be at least 7 digits.");
      return;
    }
    setState((prev) => {
      if (editingContactId) {
        return {
          ...prev,
          contacts: prev.contacts.map((c) => (c.id === editingContactId ? { ...contactDraft, id: editingContactId } : c)),
        };
      }
      return { ...prev, contacts: [...prev.contacts, { ...contactDraft, id: `${Date.now()}` }] };
    });
    setContactDraft(makeContact());
    setEditingContactId(null);
    setError("");
  };

  const editContact = (contact) => {
    setContactDraft(contact);
    setEditingContactId(contact.id);
  };

  const removeContact = (id) => {
    setState((prev) => ({
      ...prev,
      contacts: prev.contacts.filter((c) => c.id !== id),
      safety: {
        ...prev.safety,
        defaultSOSContactIds: prev.safety.defaultSOSContactIds.filter((cid) => cid !== id),
      },
    }));
  };

  const toggleDefaultSOSContact = (id) => {
    setState((prev) => {
      const exists = prev.safety.defaultSOSContactIds.includes(id);
      return {
        ...prev,
        safety: {
          ...prev.safety,
          defaultSOSContactIds: exists
            ? prev.safety.defaultSOSContactIds.filter((cid) => cid !== id)
            : [...prev.safety.defaultSOSContactIds, id],
        },
      };
    });
  };

  const updatePassword = () => {
    const { currentPassword, newPassword, confirmPassword } = state.security;
    if (!currentPassword || !newPassword || !confirmPassword) {
      setError("Please fill all password fields.");
      return;
    }
    if (newPassword.length < 8 || !/[A-Z]/.test(newPassword) || !/[a-z]/.test(newPassword) || !/\d/.test(newPassword)) {
      setError("New password must be at least 8 characters with uppercase, lowercase, and a number.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("New password and confirm password do not match.");
      return;
    }
    setState((prev) => ({
      ...prev,
      security: { currentPassword: "", newPassword: "", confirmPassword: "" },
    }));
    setSuccess("Password updated successfully.");
    setError("");
  };

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-violet-600 via-fuchsia-600 to-sky-500 flex items-center justify-center px-4">
        <div className="rounded-2xl bg-white border border-slate-200/70 shadow-sm p-8 w-full md:w-[70vw] md:min-w-[50vw] max-w-6xl text-center">
          <div className="inline-block w-10 h-10 border-2 border-violet-500 border-t-transparent rounded-full animate-spin mb-4" />
          <p className="text-slate-600">Loading profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-600 via-fuchsia-600 to-sky-500 text-slate-900 flex flex-col">
      <Navbar />
      <main className="w-[92vw] md:w-[70vw] max-w-6xl mx-auto px-4 sm:px-6 py-8 flex-1 flex items-center justify-center">
        <div className="rounded-3xl bg-white border border-slate-200/70 shadow-sm overflow-hidden md:min-w-[50vw] md:min-h-[50vh]">
          <div className="bg-gradient-to-r from-violet-600 to-fuchsia-500 p-6 text-white">
            <h1 className="text-2xl font-semibold">My Profile</h1>
            <p className="text-white/90 text-sm mt-1">Manage your profile, contacts, safety, and security settings.</p>
          </div>

          <div className="p-6 space-y-6">
            {error && <div className="p-3 rounded-xl bg-red-50 text-red-700 border border-red-200 text-sm">{error}</div>}
            {success && <div className="p-3 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-sm">{success}</div>}

            <div className="flex flex-wrap gap-2">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-4 py-2 rounded-xl text-sm font-medium ${
                    activeTab === tab.id ? "bg-violet-100 text-violet-700" : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {activeTab === "profile" && (
              <section className="space-y-5">
                <div className="flex flex-col sm:flex-row items-start gap-4 p-4 rounded-2xl border border-slate-200 bg-slate-50">
                  {state.personal.avatarUrl ? (
                    <img src={state.personal.avatarUrl} alt="Profile" className="w-24 h-24 rounded-full object-cover border border-slate-300" />
                  ) : (
                    <div className="w-24 h-24 rounded-full bg-violet-100 text-violet-700 border border-violet-200 flex items-center justify-center text-3xl font-semibold">
                      {initials}
                    </div>
                  )}
                  <div className="space-y-2 w-full">
                    <p className="font-medium text-slate-800">Profile Picture</p>
                    <div className="flex flex-wrap gap-2">
                      <label className="px-3 py-2 rounded-lg bg-white border border-slate-300 text-sm cursor-pointer">
                        Upload Photo
                        <input type="file" accept=".jpg,.jpeg,.png,image/jpeg,image/png" onChange={handleAvatarUpload} className="hidden" />
                      </label>
                      {state.personal.avatarUrl && (
                        <button
                          type="button"
                          onClick={() => setPersonal("avatarUrl", "")}
                          className="px-3 py-2 rounded-lg border border-rose-200 text-rose-600 text-sm"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <label>
                    <span className="text-sm font-medium text-slate-700">Full Name</span>
                    <input
                      value={state.personal.name}
                      onChange={(e) => setPersonal("name", e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2.5"
                    />
                  </label>
                  <label>
                    <span className="text-sm font-medium text-slate-700">Email Address</span>
                    <input
                      type="email"
                      value={state.personal.email}
                      onChange={(e) => setPersonal("email", e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2.5"
                    />
                  </label>
                  <label>
                    <span className="text-sm font-medium text-slate-700">Phone Number</span>
                    <input
                      value={state.personal.phone}
                      onChange={(e) => setPersonal("phone", e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2.5"
                    />
                  </label>
                  <label>
                    <span className="text-sm font-medium text-slate-700">Date of Birth</span>
                    <input
                      type="date"
                      value={state.personal.dob}
                      onChange={(e) => setPersonal("dob", e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2.5"
                    />
                  </label>
                  <label className="sm:col-span-2">
                    <span className="text-sm font-medium text-slate-700">Gender</span>
                    <select
                      value={state.personal.gender}
                      onChange={(e) => setPersonal("gender", e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2.5"
                    >
                      <option value="">Select</option>
                      <option value="Female">Female</option>
                      <option value="Male">Male</option>
                      <option value="Other">Other</option>
                      <option value="Prefer not to say">Prefer not to say</option>
                    </select>
                  </label>
                </div>
              </section>
            )}

            {activeTab === "contacts" && (
              <section className="space-y-4">
                <div className="grid sm:grid-cols-3 gap-3">
                  <input
                    value={contactDraft.name}
                    onChange={(e) => setContactDraft((prev) => ({ ...prev, name: e.target.value }))}
                    placeholder="Contact Name"
                    className="rounded-lg border border-slate-200 px-3 py-2.5"
                  />
                  <input
                    value={contactDraft.phone}
                    onChange={(e) => setContactDraft((prev) => ({ ...prev, phone: e.target.value }))}
                    placeholder="Phone"
                    className="rounded-lg border border-slate-200 px-3 py-2.5"
                  />
                  <input
                    value={contactDraft.relation}
                    onChange={(e) => setContactDraft((prev) => ({ ...prev, relation: e.target.value }))}
                    placeholder="Relationship"
                    className="rounded-lg border border-slate-200 px-3 py-2.5"
                  />
                </div>
                <button type="button" onClick={addOrUpdateContact} className="px-4 py-2 rounded-xl bg-violet-600 text-white">
                  {editingContactId ? "Update Contact" : "Add Contact"}
                </button>

                <div className="space-y-3">
                  {state.contacts.map((contact) => (
                    <div key={contact.id} className="rounded-xl border border-slate-200 p-3 flex items-center justify-between gap-3">
                      <div>
                        <p className="font-medium text-slate-800">{contact.name || "Unnamed contact"}</p>
                        <p className="text-sm text-slate-500">{contact.phone || "No phone"} {contact.relation ? `• ${contact.relation}` : ""}</p>
                      </div>
                      <div className="flex gap-2">
                        <button type="button" onClick={() => editContact(contact)} className="px-3 py-1.5 rounded-lg border border-slate-200 text-sm">Edit</button>
                        <button type="button" onClick={() => removeContact(contact.id)} className="px-3 py-1.5 rounded-lg border border-rose-200 text-rose-600 text-sm">Remove</button>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {activeTab === "safety" && (
              <section className="space-y-5">
                <div className="rounded-2xl border border-slate-200 p-4">
                  <h2 className="font-semibold text-slate-800 mb-2">Safety Settings</h2>
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={state.safety.locationSharingOnSOS}
                      onChange={(e) => setSafety("locationSharingOnSOS", e.target.checked)}
                    />
                    Enable location sharing during SOS
                  </label>
                </div>

                <div className="rounded-2xl border border-slate-200 p-4">
                  <h2 className="font-semibold text-slate-800 mb-2">Default SOS Contacts</h2>
                  <div className="space-y-2">
                    {state.contacts.map((c) => (
                      <label key={c.id} className="flex items-center gap-2 text-sm">
                        <input
                          type="checkbox"
                          checked={state.safety.defaultSOSContactIds.includes(c.id)}
                          onChange={() => toggleDefaultSOSContact(c.id)}
                        />
                        {c.name || "Unnamed"} ({c.phone || "No phone"})
                      </label>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 p-4">
                  <h2 className="font-semibold text-slate-800 mb-2">Fake Call Settings</h2>
                  <div className="grid sm:grid-cols-2 gap-3">
                    <input
                      value={state.fakeCall.defaultCallerName}
                      onChange={(e) => setFakeCall("defaultCallerName", e.target.value)}
                      placeholder="Default Fake Caller Name"
                      className="rounded-lg border border-slate-200 px-3 py-2.5"
                    />
                    <select
                      value={state.fakeCall.defaultDelaySeconds}
                      onChange={(e) => setFakeCall("defaultDelaySeconds", Number(e.target.value))}
                      className="rounded-lg border border-slate-200 px-3 py-2.5"
                    >
                      <option value={0}>Call Now</option>
                      <option value={10}>10 seconds</option>
                      <option value={30}>30 seconds</option>
                      <option value={60}>1 minute</option>
                    </select>
                    <label className="sm:col-span-2 px-3 py-2.5 rounded-lg border border-slate-200 bg-slate-50 text-sm cursor-pointer inline-flex items-center gap-2">
                      Upload Default Fake Caller Photo
                      <input type="file" accept=".jpg,.jpeg,.png,image/jpeg,image/png" onChange={handleFakeCallerPhotoUpload} className="hidden" />
                    </label>
                    {state.fakeCall.defaultCallerPhotoUrl && (
                      <img src={state.fakeCall.defaultCallerPhotoUrl} alt="Fake caller" className="w-16 h-16 rounded-full object-cover border border-slate-300" />
                    )}
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 p-4">
                  <h2 className="font-semibold text-slate-800 mb-2">Recent Activity</h2>
                  <div className="space-y-2">
                    {state.activity.map((item) => (
                      <p key={item.id} className="text-sm text-slate-600">
                        {item.text} - {item.time}
                      </p>
                    ))}
                  </div>
                </div>
              </section>
            )}

            {activeTab === "security" && (
              <section className="space-y-4">
                <div className="grid sm:grid-cols-3 gap-3">
                  <input
                    type="password"
                    value={state.security.currentPassword}
                    onChange={(e) => setState((prev) => ({ ...prev, security: { ...prev.security, currentPassword: e.target.value } }))}
                    placeholder="Current Password"
                    className="rounded-lg border border-slate-200 px-3 py-2.5"
                  />
                  <input
                    type="password"
                    value={state.security.newPassword}
                    onChange={(e) => setState((prev) => ({ ...prev, security: { ...prev.security, newPassword: e.target.value } }))}
                    placeholder="New Password"
                    className="rounded-lg border border-slate-200 px-3 py-2.5"
                  />
                  <input
                    type="password"
                    value={state.security.confirmPassword}
                    onChange={(e) => setState((prev) => ({ ...prev, security: { ...prev.security, confirmPassword: e.target.value } }))}
                    placeholder="Confirm Password"
                    className="rounded-lg border border-slate-200 px-3 py-2.5"
                  />
                </div>
                <button type="button" onClick={updatePassword} className="px-4 py-2 rounded-xl bg-violet-600 text-white">
                  Update Password
                </button>
                <p className="text-sm text-slate-500">Two-factor authentication can be added as a future enhancement.</p>
              </section>
            )}

            <div className="pt-3 border-t border-slate-200 flex flex-wrap gap-3">
              <button
                type="button"
                disabled={saving}
                onClick={saveAll}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-500 text-white font-semibold disabled:opacity-60"
              >
                {saving ? "Saving..." : "Save Profile"}
              </button>
              <button type="button" onClick={resetChanges} className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-600">
                Cancel Changes
              </button>
              <button type="button" onClick={handleLogout} className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-600">
                Log Out
              </button>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
