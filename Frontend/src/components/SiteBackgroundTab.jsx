import React, { useState, useEffect } from "react";
import { getSiteSettings, updateSiteSettings } from "../firebase/dbService";
import { BACKGROUND_OPTIONS } from "./Background/DynamicBackground";
import { Sparkles, Check, Monitor, Layout, Sliders, CheckCircle } from "lucide-react";

export default function SiteBackgroundTab() {
  const [activeBg, setActiveBg] = useState(() => {
    return localStorage.getItem("anarc_active_background") || "cursor-grid";
  });
  const [savingId, setSavingId] = useState(null);
  const [successToast, setSuccessToast] = useState("");

  useEffect(() => {
    getSiteSettings()
      .then((settings) => {
        if (settings?.activeBackground) {
          setActiveBg(settings.activeBackground);
          localStorage.setItem("anarc_active_background", settings.activeBackground);
        }
      })
      .catch((err) => console.warn("Error fetching site background setting:", err));
  }, []);

  const handleSelectBackground = async (bgId) => {
    setSavingId(bgId);
    try {
      await updateSiteSettings({ activeBackground: bgId });
      setActiveBg(bgId);
      localStorage.setItem("anarc_active_background", bgId);
      setSuccessToast(`Background successfully changed to "${BACKGROUND_OPTIONS.find((b) => b.id === bgId)?.name}"! All pages are now displaying it.`);
      setTimeout(() => setSuccessToast(""), 5000);
    } catch (err) {
      alert("Failed to update site background: " + err.message);
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-2xl border border-[rgba(94,234,240,0.3)] bg-[rgba(8,15,22,0.65)] p-6 sm:p-8 backdrop-blur-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[#5eeaf0]/30 bg-[#5eeaf0]/10 text-[#5eeaf0] font-mono text-xs font-semibold tracking-wider uppercase mb-3">
              <Sliders className="w-3.5 h-3.5" />
              <span>SITE APPEARANCE · GLOBAL BACKGROUND</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#f1f7fa] tracking-tight">
              Website Canvas Backgrounds
            </h2>
            <p className="mt-2 text-xs sm:text-sm text-[#96a3ad] max-w-2xl leading-relaxed">
              Choose the global animated canvas background for the entire ANARC platform. Selecting any theme instantly broadcasts the change to all visitors in real-time.
            </p>
          </div>

          <div className="flex items-center gap-2 px-4 py-3 rounded-xl border border-white/10 bg-black/40 flex-shrink-0">
            <Monitor className="w-5 h-5 text-[#5eeaf0]" />
            <div className="text-left">
              <span className="text-[10px] font-mono uppercase text-[#8a9aa6] block">Active Theme</span>
              <span className="text-xs font-mono font-bold text-[#f1f7fa]">
                {BACKGROUND_OPTIONS.find((b) => b.id === activeBg)?.name || activeBg}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Success Toast */}
      {successToast && (
        <div className="p-4 rounded-xl border border-green-500/40 bg-green-500/10 text-green-300 text-xs sm:text-sm flex items-center gap-3">
          <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0" />
          <span>{successToast}</span>
        </div>
      )}

      {/* Background Options Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {BACKGROUND_OPTIONS.map((option) => {
          const isSelected = activeBg === option.id;
          const isSaving = savingId === option.id;

          return (
            <div
              key={option.id}
              className={`rounded-2xl border p-5 flex flex-col justify-between transition-all duration-300 relative overflow-hidden backdrop-blur-xl ${
                isSelected
                  ? "border-[#5eeaf0] bg-[rgba(94,234,240,0.06)] shadow-[0_0_30px_rgba(94,234,240,0.2)]"
                  : "border-[rgba(138,164,178,0.2)] bg-[rgba(8,15,22,0.55)] hover:border-[#5eeaf0]/50 hover:bg-[rgba(8,15,22,0.7)]"
              }`}
            >
              {isSelected && (
                <div className="absolute top-0 right-0 px-3 py-1 bg-[#5eeaf0] text-[#050a12] font-mono font-bold text-[10px] tracking-wider uppercase rounded-bl-xl shadow-md flex items-center gap-1">
                  <Check className="w-3 h-3" />
                  <span>ACTIVE ON LIVE SITE</span>
                </div>
              )}

              <div>
                <div className="flex items-center gap-2 mb-3">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase bg-white/10 text-[#d7f9fa] border border-white/15">
                    {option.badge}
                  </span>
                </div>

                <h3 className="text-lg font-bold text-[#f1f7fa] mb-1.5 leading-snug">
                  {option.name}
                </h3>

                <p className="text-xs text-[#8a9aa6] leading-relaxed mb-6">
                  {option.description}
                </p>
              </div>

              <div className="pt-4 border-t border-white/10 mt-auto">
                {isSelected ? (
                  <div className="w-full py-2.5 rounded-xl border border-[#5eeaf0]/40 bg-[#5eeaf0]/15 text-[#5eeaf0] font-mono text-xs font-semibold text-center flex items-center justify-center gap-2">
                    <Check className="w-4 h-4" />
                    <span>Currently Applied</span>
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={isSaving}
                    onClick={() => handleSelectBackground(option.id)}
                    className="w-full py-2.5 rounded-xl border border-[#5eeaf0]/30 bg-[#5eeaf0]/10 text-[#5eeaf0] hover:bg-[#5eeaf0]/20 hover:border-[#5eeaf0] font-mono text-xs font-semibold transition-all cursor-pointer flex items-center justify-center gap-2"
                  >
                    <span>{isSaving ? "Applying..." : "Activate Background"}</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

