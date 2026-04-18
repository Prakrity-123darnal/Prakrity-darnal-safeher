/**
 * Displays and manages the trusted contacts used by the SOS workflow.
 */
import React, { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import api from "../services/api";
import { trustedContacts } from "../utils/mockData";

export default function TrustedContacts() {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: "", relation: "", phone: "", email: "" });

  const normalizeContact = (c) => ({
    id: c._id || c.id || Date.now(),
    name: c.contactName || c.name || "",
    relation: c.relation || "Contact",
    phone: c.contactPhone || c.phone || "",
    email: c.contactEmail || c.email || "",
    priority: c.priority || "Secondary",
  });

  useEffect(() => {
    let cancelled = false;
    api.get("/api/contacts").then(({ data }) => {
      const list = Array.isArray(data) ? data : data?.data;
      if (!cancelled && Array.isArray(list)) setContacts(list.map(normalizeContact));
    }).catch(() => {
      if (!cancelled) setContacts(trustedContacts.map(normalizeContact));
    }).finally(() => {
      if (!cancelled) setLoading(false);
    });
    return () => { cancelled = true; };
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.phone.trim()) return;
    const payload = {
      contactName: form.name.trim(),
      contactPhone: form.phone.trim(),
      contactEmail: form.email.trim().toLowerCase(),
      relation: form.relation.trim() || "Contact",
      priority: "Secondary",
    };
    try {
      const { data } = await api.post("/api/contacts", payload);
      const saved = normalizeContact(data?.data || payload);
      setContacts((prev) => [...prev, saved]);
      setForm({ name: "", relation: "", phone: "", email: "" });
      setShowModal(false);
      setError("");
    } catch {
      setContacts((prev) => [
        ...prev,
        normalizeContact({ id: Date.now(), name: payload.contactName, phone: payload.contactPhone, email: payload.contactEmail, relation: payload.relation, priority: "Secondary" }),
      ]);
      setForm({ name: "", relation: "", phone: "", email: "" });
      setShowModal(false);
      setError("The contact could not be saved to the backend. It has been retained temporarily in the current interface session.");
    }
  };

  const handleRemove = async (contactId) => {
    const previous = contacts;
    setContacts((prev) => prev.filter((c) => c.id !== contactId));
    try {
      if (String(contactId).length > 10) {
        await api.delete(`/api/contacts/${contactId}`);
      }
    } catch {
      setContacts(previous);
      setError("Could not remove contact from server.");
    }
  };

  const displayList = contacts.length ? contacts : trustedContacts.map(normalizeContact);

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-600 via-fuchsia-600 to-sky-500 text-slate-900 flex flex-col">
      <Navbar />
      <main className="w-[92vw] md:w-[70vw] max-w-6xl mx-auto px-4 sm:px-6 py-8 flex-1 flex items-center justify-center">
        <div className="rounded-3xl bg-white border border-slate-200/70 shadow-sm overflow-hidden md:min-w-[50vw] md:min-h-[50vh]">
          <div className="bg-gradient-to-r from-violet-600 to-fuchsia-500 p-6 text-white">
            <h1 className="text-2xl font-bold">Trusted Contacts</h1>
            <p className="text-white/90 text-sm mt-1">People who will be notified in an emergency. Add at least one contact.</p>
          </div>
          <div className="p-6">
            {error && <div className="mb-4 p-3 rounded-xl bg-amber-50 text-amber-800 text-sm">{error}</div>}
            {loading ? (
              <p className="text-slate-500 py-6">Loading contacts...</p>
            ) : (
              <ul className="space-y-4">
                {displayList.map((c) => (
                  <li key={c.id} className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 border border-slate-200/70">
                    <div className="flex items-center gap-3">
                      <span className="w-12 h-12 rounded-full bg-violet-100 text-violet-700 flex items-center justify-center font-semibold">{(c.name || "?").charAt(0)}</span>
                      <div>
                        <p className="font-semibold text-slate-800">{c.name}</p>
                        <p className="text-sm text-slate-500">{c.relation} · {c.phone}</p>
                        {c.email && <p className="text-xs text-slate-500">{c.email}</p>}
                        {c.priority && <span className="text-xs text-violet-600 font-medium">{c.priority}</span>}
                      </div>
                    </div>
                    <button type="button" onClick={() => handleRemove(c.id)} className="text-slate-400 hover:text-rose-500 text-sm">Remove</button>
                  </li>
                ))}
              </ul>
            )}
            <button
              type="button"
              onClick={() => setShowModal(true)}
              className="mt-6 w-full py-3 rounded-xl border-2 border-dashed border-violet-200 text-violet-600 font-semibold hover:bg-violet-50 transition"
            >
              + Add trusted contact
            </button>
          </div>
        </div>
      </main>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50" onClick={() => setShowModal(false)}>
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-xl font-semibold text-slate-900 mb-4">Add contact</h2>
            <form onSubmit={handleAdd} className="space-y-3">
              <input type="text" placeholder="Full name" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} className="w-full rounded-xl border border-slate-200 px-4 py-3" required />
              <input type="text" placeholder="Relation (e.g. Sister)" value={form.relation} onChange={(e) => setForm((f) => ({ ...f, relation: e.target.value }))} className="w-full rounded-xl border border-slate-200 px-4 py-3" />
              <input type="tel" placeholder="Phone number" value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} className="w-full rounded-xl border border-slate-200 px-4 py-3" required />
              <input type="email" placeholder="Email (optional)" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} className="w-full rounded-xl border border-slate-200 px-4 py-3" />
              <div className="flex gap-2 pt-2">
                <button type="submit" className="flex-1 flex items-center justify-center py-3 rounded-xl bg-violet-600 text-white font-semibold hover:opacity-90">Add</button>
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 flex items-center justify-center py-3 rounded-xl border border-slate-200 text-slate-600">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
      <Footer />
    </div>
  );
}
