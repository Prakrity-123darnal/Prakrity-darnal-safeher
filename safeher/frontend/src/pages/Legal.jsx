import React from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

const sections = [
  { title: "Your rights", content: "You have the right to safety, dignity, and freedom from harassment in public and private spaces. Laws in many countries protect against stalking, verbal abuse, and physical assault." },
  { title: "Reporting", content: "You can report incidents to local police and use SafeHer to submit anonymous community reports. Keep any evidence (messages, photos) if you choose to pursue legal action." },
  { title: "Privacy", content: "SafeHer does not share your personal data with third parties for marketing. Location data is used only when you activate SOS or share location with trusted contacts." },
];

export default function Legal() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-600 via-fuchsia-600 to-sky-500 text-slate-900 flex flex-col">
      <Navbar />
      <main className="w-[92vw] md:w-[70vw] max-w-6xl mx-auto px-4 sm:px-6 py-8 flex-1 flex items-center justify-center">
        <div className="rounded-3xl bg-white border border-slate-200/70 shadow-sm overflow-hidden md:min-w-[50vw] md:min-h-[50vh]">
          <div className="bg-gradient-to-r from-violet-600 to-fuchsia-500 p-6 text-white">
            <h1 className="text-2xl font-bold">Legal & Privacy</h1>
            <p className="text-white/90 text-sm mt-1">Know your rights and how we protect your data.</p>
          </div>
          <div className="p-6 space-y-6">
            {sections.map((s) => (
              <section key={s.title} className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70">
                <h2 className="font-semibold text-slate-800">{s.title}</h2>
                <p className="text-sm text-slate-600 mt-2">{s.content}</p>
              </section>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
