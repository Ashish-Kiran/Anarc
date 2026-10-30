import React, { useEffect, useRef, useState } from "react";
import { Application } from "@splinetool/runtime";

export default function HeroSection({
  title = "We build the machines that",
  titleHighlight = "learn to move.",
  subtitle = "Autonomous rovers, embedded systems, and open builds from a lab that runs on solder smoke and late-night debugging. Move your cursor across the board.",
  ctaLabel = "Join Us",
  onCtaClick,
  meta = "Currently probing: line-follower & sand-rover-v2",
}) {
  const canvasRef = useRef(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let isMounted = true;
    let app = null;

    try {
      app = new Application(canvas);

      const configureScene = (splineApp) => {
        try {
          splineApp.setBackgroundColor("transparent");
          if (splineApp._scene?.activePage?.bgColor) {
            splineApp._scene.activePage.bgColor.a = 0;
          }
          if (splineApp._renderer) {
            splineApp._renderer.clearAlphaOverride = 0;
            if (typeof splineApp._renderer.setClearAlpha === "function") {
              splineApp._renderer.setClearAlpha(0);
            }
          }

          // Global mouse tracking across entire window
          if (typeof splineApp.setGlobalEvents === "function") {
            splineApp.setGlobalEvents(true);
          }

          // Hide built-in background objects
          if (typeof splineApp.getAllObjects === "function") {
            const all = splineApp.getAllObjects();
            all.forEach((obj) => {
              const name = (obj.name || "").toLowerCase();
              if (
                name.includes("background") ||
                name.includes("rectangle") ||
                name.includes("plane") ||
                name.includes("backdrop") ||
                name.includes("floor")
              ) {
                obj.visible = false;
              }
            });
          }
        } catch (e) {
          console.warn("Scene configuration warning:", e);
        }
      };

      app
        .load("/robot-black.splinecode")
        .then(() => {
          configureScene(app);
          if (isMounted) setIsLoaded(true);
        })
        .catch((err) => {
          console.warn("Local Spline load failed, falling back to CDN:", err);
          return app.load(
            "https://prod.spline.design/tYkR5peOOdOd2h9h/scene.splinecode"
          );
        })
        .then(() => {
          configureScene(app);
          if (isMounted) setIsLoaded(true);
        })
        .catch((err) => {
          console.error("Failed to load black robot Spline scene:", err);
          if (isMounted) setLoadError(true);
        });
    } catch (e) {
      console.error("Spline application init error:", e);
      if (isMounted) setLoadError(true);
    }

    return () => {
      isMounted = false;
      if (app) {
        try {
          app.dispose();
        } catch {
          // Ignore cleanup errors
        }
      }
    };
  }, []);

  return (
    <section className="relative w-full min-h-screen bg-transparent text-white flex flex-col items-center overflow-hidden select-none">
      <style>{`
        #robot-canvas-wrapper canvas {
          width: 100% !important;
          height: 100% !important;
          display: block;
          outline: none;
          background: transparent !important;
        }
      `}</style>

      {/* ===== ROBOT CONTAINER ===== */}
      <div className="relative w-full flex flex-col items-center pt-20 sm:pt-24 md:pt-28">
        {/* Spline 3D Robot */}
        <div
          id="robot-canvas-wrapper"
          className="relative z-10 w-[320px] sm:w-[400px] md:w-[460px] h-[320px] sm:h-[380px] md:h-[420px] cursor-grab active:cursor-grabbing"
          style={{
            maskImage: "linear-gradient(to bottom, black 55%, rgba(0,0,0,0.7) 72%, transparent 92%)",
            WebkitMaskImage: "linear-gradient(to bottom, black 55%, rgba(0,0,0,0.7) 72%, transparent 92%)",
          }}
        >
          <canvas ref={canvasRef} className="w-full h-full block bg-transparent" />

          {/* Loading state */}
          {!isLoaded && !loadError && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-xs font-mono text-[#8fd8dd] pointer-events-none">
              <div className="w-8 h-8 rounded-full border-2 border-[#5eeaf0]/20 border-t-[#5eeaf0] animate-spin" />
              <span>Initializing...</span>
            </div>
          )}
          {loadError && (
            <div className="absolute inset-0 flex items-center justify-center text-xs font-mono text-red-400">
              Unable to load 3D scene.
            </div>
          )}
        </div>
      </div>

      {/* ===== TYPOGRAPHY ===== */}
      <div className="relative z-20 max-w-3xl mx-auto text-center flex flex-col items-center px-6 -mt-6 sm:-mt-8">
        {/* Headline */}
        <h1 className="text-3xl sm:text-[2.75rem] md:text-[3.25rem] font-extrabold tracking-tight text-white leading-[1.15] sm:leading-[1.15]">
          {title}{" "}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#5eeaf0] via-[#38bdf8] to-[#0284c7]">
            {titleHighlight}
          </span>
        </h1>

        {/* Subtitle */}
        <p className="mt-5 sm:mt-6 text-sm sm:text-[0.95rem] text-slate-400 max-w-xl mx-auto leading-relaxed">
          {subtitle}
        </p>

        {/* CTA Button */}
        <div className="mt-7 sm:mt-8">
          <button
            type="button"
            onClick={onCtaClick}
            className="group inline-flex items-center gap-3 px-7 py-3 rounded-xl text-sm font-semibold text-white bg-[#0a1523]/90 border border-[#5eeaf0]/25 hover:border-[#5eeaf0]/70 hover:bg-[#0f2136] shadow-[0_4px_20px_rgba(0,0,0,0.5)] hover:shadow-[0_0_30px_rgba(94,234,240,0.25)] transition-all duration-300 cursor-pointer"
          >
            <span>{ctaLabel}</span>
            <svg
              className="w-4 h-4 text-[#5eeaf0] transition-transform duration-300 group-hover:translate-x-1"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M14 5l7 7m0 0l-7 7m7-7H3"
              />
            </svg>
          </button>
        </div>

        {/* Telemetry line */}
        <div className="mt-5 sm:mt-6 font-mono text-xs text-[#6b7c8a] tracking-wider flex items-center gap-2">
          <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#5eeaf0] shadow-[0_0_6px_#5eeaf0]" />
          <span>[ {meta} ]</span>
        </div>
      </div>

      {/* ===== BOTTOM DIVIDER WITH EMBLEM ===== */}
      <div className="relative w-full max-w-3xl mt-12 sm:mt-14 mb-4 flex items-center justify-center px-6">
        <div className="absolute inset-0 flex items-center px-6">
          <div className="w-full h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
        </div>
        <div className="relative z-10 w-10 h-10 rounded-full bg-[#050b13] border border-white/10 flex items-center justify-center shadow-[0_0_20px_rgba(0,0,0,0.8)]">
          <img src="/AnarcLogo.png" alt="" className="w-5 h-5 object-contain opacity-40" onError={(e) => { e.target.style.display = 'none'; }} />
        </div>
      </div>
    </section>
  );
}
