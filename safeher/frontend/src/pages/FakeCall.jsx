import React, { useEffect, useMemo, useRef, useState } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

const suggestedCallers = ["Mom", "Dad", "Friend", "Boss", "Sister", "Unknown"];

const delayOptions = [
  { label: "Call now", value: 0 },
  { label: "In 10 seconds", value: 10 },
  { label: "In 30 seconds", value: 30 },
  { label: "In 1 minute", value: 60 },
  { label: "Custom time", value: -1 },
];

export default function FakeCall() {
  const [callerName, setCallerName] = useState("Mom");
  const [photoUrl, setPhotoUrl] = useState("");
  const [delaySeconds, setDelaySeconds] = useState(10);
  const [customSeconds, setCustomSeconds] = useState(20);
  const [ringtone, setRingtone] = useState("default");
  const [countdown, setCountdown] = useState(null);
  const [callState, setCallState] = useState("idle"); // idle | incoming | oncall
  const [onCallSeconds, setOnCallSeconds] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [flashEnabled, setFlashEnabled] = useState(true);
  const [vibrationEnabled, setVibrationEnabled] = useState(true);
  const [status, setStatus] = useState("");
  const [flashActive, setFlashActive] = useState(false);
  const timerRef = useRef(null);
  const intervalRef = useRef(null);
  const onCallTimerRef = useRef(null);
  const audioCtxRef = useRef(null);

  const initials = useMemo(() => {
    const parts = callerName.trim().split(/\s+/).filter(Boolean);
    return parts.slice(0, 2).map((p) => p[0]?.toUpperCase()).join("") || "?";
  }, [callerName]);

  const playTone = (ctx, frequency, startAt, duration, volume = 0.18, type = "triangle") => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(frequency, startAt);
    gain.gain.setValueAtTime(0.0001, startAt);
    gain.gain.exponentialRampToValueAtTime(volume, startAt + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(startAt);
    osc.stop(startAt + duration + 0.03);
  };

  const stopAudio = () => {
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
  };

  const playRingtone = () => {
    if (ringtone === "silent") return;
    const AudioContextRef = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextRef) return;
    stopAudio();
    const ctx = new AudioContextRef();
    audioCtxRef.current = ctx;
    const now = ctx.currentTime + 0.05;
    if (ringtone === "alarm") {
      for (let i = 0; i < 8; i += 1) {
        const base = now + i * 0.42;
        playTone(ctx, 1200, base, 0.18, 0.17, "square");
        playTone(ctx, 900, base + 0.2, 0.18, 0.14, "square");
      }
    } else if (ringtone === "classic") {
      for (let i = 0; i < 6; i += 1) {
        const base = now + i * 0.86;
        playTone(ctx, 784, base, 0.16, 0.16, "sine");
        playTone(ctx, 988, base + 0.2, 0.16, 0.16, "sine");
      }
    } else {
      // iPhone-like digital trill pattern (inspired, not exact Apple ringtone)
      const pattern = [659, 880, 1047, 880];
      for (let i = 0; i < 6; i += 1) {
        const base = now + i * 0.72;
        pattern.forEach((freq, step) => {
          playTone(ctx, freq, base + step * 0.12, 0.1, 0.16, "triangle");
        });
      }
    }
    setTimeout(stopAudio, 5400);
  };

  const clearTimers = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (intervalRef.current) clearInterval(intervalRef.current);
    timerRef.current = null;
    intervalRef.current = null;
  };

  const stopOnCallTimer = () => {
    if (onCallTimerRef.current) {
      clearInterval(onCallTimerRef.current);
      onCallTimerRef.current = null;
    }
  };

  const triggerIncoming = () => {
    setCallState("incoming");
    setStatus(`${callerName} is calling...`);
    playRingtone();
    if (vibrationEnabled && navigator.vibrate) navigator.vibrate([300, 200, 300, 200, 400]);
    if (flashEnabled) {
      setFlashActive(true);
      setTimeout(() => setFlashActive(false), 4500);
    }
  };

  const startFakeCall = (seconds = delaySeconds) => {
    clearTimers();
    stopOnCallTimer();
    stopAudio();
    setCallState("idle");
    setOnCallSeconds(0);
    setIsMuted(false);
    const wait = Number(seconds) || 0;
    if (wait <= 0) {
      triggerIncoming();
      return;
    }

    setCountdown(wait);
    setStatus(`Fake call will start in ${wait} seconds.`);
    intervalRef.current = setInterval(() => {
      setCountdown((prev) => {
        if (!prev || prev <= 1) {
          clearInterval(intervalRef.current);
          intervalRef.current = null;
          return null;
        }
        return prev - 1;
      });
    }, 1000);
    timerRef.current = setTimeout(triggerIncoming, wait * 1000);
  };

  const acceptCall = () => {
    setCallState("oncall");
    setFlashActive(false);
    stopAudio();
    setStatus(`In call with ${callerName}`);
    setOnCallSeconds(0);
    stopOnCallTimer();
    onCallTimerRef.current = setInterval(() => {
      setOnCallSeconds((prev) => prev + 1);
    }, 1000);
  };

  const declineCall = () => {
    setCallState("idle");
    setFlashActive(false);
    stopAudio();
    setStatus("Call declined.");
  };

  const endCall = () => {
    stopOnCallTimer();
    setCallState("idle");
    setFlashActive(false);
    setStatus("Call ended.");
    setOnCallSeconds(0);
    setIsMuted(false);
  };

  const onPhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setStatus("Please upload JPG, JPEG, or PNG image.");
      return;
    }
    const url = URL.createObjectURL(file);
    setPhotoUrl((prev) => {
      if (prev?.startsWith("blob:")) URL.revokeObjectURL(prev);
      return url;
    });
  };

  const formattedCallTime = useMemo(() => {
    const mm = String(Math.floor(onCallSeconds / 60)).padStart(2, "0");
    const ss = String(onCallSeconds % 60).padStart(2, "0");
    return `${mm}:${ss}`;
  }, [onCallSeconds]);

  useEffect(() => {
    return () => {
      clearTimers();
      stopOnCallTimer();
      stopAudio();
      if (photoUrl?.startsWith("blob:")) URL.revokeObjectURL(photoUrl);
    };
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-600 via-fuchsia-600 to-sky-500 text-[#1A202C] flex flex-col">
      <Navbar />
      <main className="w-[92vw] md:w-[70vw] max-w-6xl mx-auto px-4 sm:px-6 py-8 flex-1 flex items-center justify-center">
        <div className="rounded-3xl bg-white border border-slate-200/70 shadow-sm overflow-hidden md:min-w-[50vw] md:min-h-[50vh]">
          <div className="bg-[#6B46C1] p-6 text-white">
            <h1 className="text-2xl font-medium">Fake Call</h1>
            <p className="text-white/90 text-sm mt-1">Create a realistic incoming call to exit uncomfortable situations.</p>
          </div>

          <div className="p-6 space-y-6">
            <section className="rounded-2xl border border-slate-200 p-4 space-y-4">
              <h2 className="text-lg font-medium">Caller Setup</h2>
              <div className="grid md:grid-cols-2 gap-4">
                <label className="text-sm">
                  <span className="block mb-1 font-medium">Caller Name</span>
                  <input
                    value={callerName}
                    onChange={(e) => setCallerName(e.target.value)}
                    list="caller-suggestions"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2"
                  />
                  <datalist id="caller-suggestions">
                    {suggestedCallers.map((name) => (
                      <option key={name} value={name} />
                    ))}
                  </datalist>
                </label>
                <label className="text-sm">
                  <span className="block mb-1 font-medium">Caller Photo (JPG/PNG)</span>
                  <input
                    type="file"
                    accept=".jpg,.jpeg,.png,image/jpeg,image/png"
                    onChange={onPhotoUpload}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 file:mr-3 file:rounded-lg file:border-0 file:bg-violet-100 file:px-3 file:py-1.5 file:text-violet-700"
                  />
                </label>
              </div>

              <div className="flex items-center gap-3">
                {photoUrl ? (
                  <img src={photoUrl} alt={callerName} className="w-14 h-14 rounded-full object-cover border border-slate-300" />
                ) : (
                  <div className="w-14 h-14 rounded-full bg-slate-200 border border-slate-300 flex items-center justify-center font-medium">
                    {initials}
                  </div>
                )}
                <p className="text-sm text-slate-600">{callerName} calling...</p>
              </div>
            </section>

            <section className="rounded-2xl border border-slate-200 p-4 space-y-3">
              <h2 className="text-lg font-medium">Fake Call Timer</h2>
              <div className="grid sm:grid-cols-2 gap-2">
                {delayOptions.map((option) => (
                  <label key={option.value} className="flex items-center gap-2 text-sm">
                    <input
                      type="radio"
                      name="delay"
                      checked={delaySeconds === option.value}
                      onChange={() => setDelaySeconds(option.value)}
                    />
                    {option.label}
                  </label>
                ))}
              </div>
              {delaySeconds === -1 && (
                <label className="text-sm block">
                  <span className="block mb-1 font-medium">Custom time (seconds)</span>
                  <input
                    type="number"
                    min={1}
                    value={customSeconds}
                    onChange={(e) => setCustomSeconds(Number(e.target.value) || 1)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2"
                  />
                </label>
              )}

              <label className="text-sm block">
                <span className="block mb-1 font-medium">Ringtone</span>
                <select
                  value={ringtone}
                  onChange={(e) => setRingtone(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2"
                >
                  <option value="default">Default Phone Ringtone</option>
                  <option value="classic">Classic Ring</option>
                  <option value="alarm">Alarm Tone</option>
                  <option value="silent">Silent Mode</option>
                </select>
              </label>

              <button
                type="button"
                onClick={() => startFakeCall(delaySeconds === -1 ? customSeconds : delaySeconds)}
                className="w-full rounded-2xl py-3 text-white font-medium bg-[#F687B3] hover:opacity-90"
              >
                Start Incoming Call
              </button>
              {(countdown !== null || status) && (
                <p className="text-sm text-slate-600">{countdown !== null ? `Starting in ${countdown}s...` : status}</p>
              )}
            </section>

            <section className="rounded-2xl border border-slate-200 p-4 space-y-2">
              <h2 className="text-lg font-medium">Quick Escape Mode</h2>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={vibrationEnabled} onChange={(e) => setVibrationEnabled(e.target.checked)} />
                Enable Loud Vibration
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={flashEnabled} onChange={(e) => setFlashEnabled(e.target.checked)} />
                Enable Flash Screen
              </label>
            </section>

            <p className="text-sm text-[#1A202C]">
              This feature simulates an incoming phone call to help you leave uncomfortable or unsafe situations. Use responsibly.
            </p>
          </div>
        </div>
      </main>
      <Footer />

      {flashActive && <div className="fixed inset-0 bg-white/70 pointer-events-none flash-screen z-40" />}

      {callState === "incoming" && (
        <div className="fixed inset-0 z-50 bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 text-white flex flex-col">
          <div className="pt-10 px-6 text-center">
            <p className="text-slate-300 text-sm tracking-wide">Incoming Call</p>
          </div>

          <div className="flex-1 flex flex-col items-center justify-center px-6 text-center">
            {photoUrl ? (
              <img
                src={photoUrl}
                alt={callerName}
                className="w-32 h-32 rounded-full object-cover border-2 border-white/30 shadow-2xl"
              />
            ) : (
              <div className="w-32 h-32 rounded-full bg-white/15 border border-white/25 flex items-center justify-center text-4xl font-medium shadow-2xl">
                {initials}
              </div>
            )}
            <p className="mt-6 text-4xl font-medium">{callerName}</p>
            <p className="mt-2 text-slate-300 text-lg">mobile</p>
          </div>

          <div className="px-6 pb-12">
            <div className="grid grid-cols-2 gap-6 max-w-md mx-auto">
              <button type="button" onClick={declineCall} className="flex flex-col items-center gap-2">
                <span className="w-16 h-16 rounded-full bg-rose-500 flex items-center justify-center text-2xl">✕</span>
                <span className="text-sm text-slate-200">Decline</span>
              </button>
              <button type="button" onClick={acceptCall} className="flex flex-col items-center gap-2">
                <span className="w-16 h-16 rounded-full bg-emerald-500 flex items-center justify-center text-2xl">📞</span>
                <span className="text-sm text-slate-200">Accept</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {callState === "oncall" && (
        <div className="fixed inset-0 z-50 bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 text-white flex flex-col items-center justify-center px-6">
          {photoUrl ? (
            <img
              src={photoUrl}
              alt={callerName}
              className="w-28 h-28 rounded-full object-cover border-2 border-white/30 shadow-2xl"
            />
          ) : (
            <div className="w-28 h-28 rounded-full bg-white/15 border border-white/25 flex items-center justify-center text-4xl font-medium shadow-2xl">
              {initials}
            </div>
          )}
          <p className="mt-5 text-4xl font-medium">{callerName}</p>
          <p className="mt-2 text-slate-300 text-lg">{formattedCallTime}</p>
          <div className="mt-8 flex gap-4">
            <button
              type="button"
              onClick={() => setIsMuted((prev) => !prev)}
              className="rounded-2xl px-6 py-3 bg-white/15 border border-white/20"
            >
              {isMuted ? "Unmute" : "Mute"}
            </button>
            <button
              type="button"
              onClick={endCall}
              className="rounded-2xl px-6 py-3 bg-rose-500"
            >
              End Call
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
