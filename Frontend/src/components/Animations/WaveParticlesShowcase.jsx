import React, { useEffect, useRef, useState } from "react";
import { Layers, Activity, Sliders, Radio, Compass, RefreshCw } from "lucide-react";

export default function WaveParticlesShowcase() {
  const [activeMode, setActiveMode] = useState("structure"); // 'structure' | 'ripples'
  const [colorTheme, setColorTheme] = useState("cyan"); // 'cyan' | 'copper' | 'white'
  const [speedMultiplier, setSpeedMultiplier] = useState(1);
  const canvasRef = useRef(null);
  const mouseRef = useRef({ x: -9999, y: -9999, active: false });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    let animId;
    let width = 0;
    let height = 0;

    const resize = () => {
      const rect = canvas.parentElement.getBoundingClientRect();
      width = canvas.width = rect.width;
      height = canvas.height = rect.height;
    };
    resize();
    window.addEventListener("resize", resize);

    // Track mouse over canvas
    const handleMouseMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      mouseRef.current = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        active: true,
      };
    };
    const handleMouseLeave = () => {
      mouseRef.current.active = false;
    };

    canvas.addEventListener("mousemove", handleMouseMove);
    canvas.addEventListener("mouseleave", handleMouseLeave);

    // ── Build Datasets for both Modes ──

    // 1. STRUCTURE: Square Grid (48 x 48 dots)
    const GRID_SIZE = 46;
    const SPACING = 11;
    const structureGrid = [];
    for (let r = 0; r < GRID_SIZE; r++) {
      for (let c = 0; c < GRID_SIZE; c++) {
        structureGrid.push({
          gridX: (c - GRID_SIZE / 2) * SPACING,
          gridY: (r - GRID_SIZE / 2) * SPACING,
          c,
          r,
        });
      }
    }

    // 2. RIPPLES: Polar Concentric Rays
    const RAYS = 48;
    const RINGS = 30;
    const INNER_RADIUS = 28;
    const OUTER_RADIUS = 230;
    const ripplesPoints = [];
    for (let ring = 0; ring < RINGS; ring++) {
      const radius = INNER_RADIUS + (ring / (RINGS - 1)) * (OUTER_RADIUS - INNER_RADIUS);
      for (let ray = 0; ray < RAYS; ray++) {
        const theta = (ray / RAYS) * Math.PI * 2;
        ripplesPoints.push({
          radius,
          theta,
          ray,
          ring,
        });
      }
    }

    let time = 0;

    // ── Render Loop ──
    const render = () => {
      time += 0.02 * speedMultiplier;
      ctx.clearRect(0, 0, width, height);

      const centerX = width / 2;
      const centerY = height / 2;
      const mouse = mouseRef.current;

      // Color picker
      let baseR = 94,
        baseG = 234,
        baseB = 240; // cyan
      if (colorTheme === "copper") {
        baseR = 217;
        baseG = 154;
        baseB = 91;
      } else if (colorTheme === "white") {
        baseR = 245;
        baseG = 248;
        baseB = 250;
      }

      // ─────────────────────────────────────────────────────────────
      // MODE A: STRUCTURE (Undulating 3D Square Dot Wave Grid)
      // ─────────────────────────────────────────────────────────────
      if (activeMode === "structure") {
        // Isometric perspective tilt
        const tiltX = 0.88;
        const tiltY = 0.52;

        for (let i = 0; i < structureGrid.length; i++) {
          const pt = structureGrid[i];

          // Compound harmonic waves (matches Reference Image 1)
          const wave1 = Math.sin(pt.gridX * 0.035 + time * 1.8) * Math.cos(pt.gridY * 0.035 + time * 1.4);
          const wave2 = Math.sin((pt.gridX + pt.gridY) * 0.025 + time * 2.2) * 0.5;
          const wave3 = Math.cos(pt.gridX * 0.05 - time) * 0.3;
          let elevation = (wave1 + wave2 + wave3) * 26; // Z height

          // Project in 3D
          let scrX = centerX + pt.gridX * tiltX;
          let scrY = centerY + pt.gridY * tiltY - elevation;

          // Mouse perturbation ripple
          if (mouse.active) {
            const dx = scrX - mouse.x;
            const dy = scrY - mouse.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 140) {
              const rippleFactor = Math.sin(dist * 0.1 - time * 6) * (1 - dist / 140) * 18;
              scrY -= rippleFactor;
              elevation += rippleFactor;
            }
          }

          // Elevation-based intensity
          const normElevation = (elevation + 30) / 60; // 0 to 1
          const alpha = Math.max(0.15, Math.min(0.95, 0.2 + normElevation * 0.75));
          const size = Math.max(0.8, 1.2 + normElevation * 1.1);

          ctx.beginPath();
          ctx.arc(scrX, scrY, size, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${baseR},${baseG},${baseB},${alpha})`;
          ctx.fill();

          // Subtle glow on crests
          if (normElevation > 0.75) {
            ctx.shadowColor = `rgba(${baseR},${baseG},${baseB},0.5)`;
            ctx.shadowBlur = 4;
          } else {
            ctx.shadowBlur = 0;
          }
        }
      }

      // ─────────────────────────────────────────────────────────────
      // MODE B: RIPPLES (Concentric Polar Dot Waves)
      // ─────────────────────────────────────────────────────────────
      else if (activeMode === "ripples") {
        for (let i = 0; i < ripplesPoints.length; i++) {
          const pt = ripplesPoints[i];

          // Outward propagating harmonic ripple (matches Reference Image 3)
          const ripplePhase = pt.radius * 0.07 - time * 2.8;
          const wave = Math.sin(ripplePhase);
          const angularMod = Math.sin(pt.theta * 4 + time) * 0.15; // subtle organic twist

          const radialDistortion = (wave + angularMod) * 12;
          const effectiveRadius = pt.radius + radialDistortion;

          let scrX = centerX + Math.cos(pt.theta) * effectiveRadius;
          let scrY = centerY + Math.sin(pt.theta) * effectiveRadius;

          // Mouse proximity focal deflection
          if (mouse.active) {
            const dx = scrX - mouse.x;
            const dy = scrY - mouse.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 120) {
              const repel = (1 - dist / 120) * 15;
              scrX += (dx / dist) * repel;
              scrY += (dy / dist) * repel;
            }
          }

          // Crest illumination
          const isCrest = (wave + 1) / 2; // 0 to 1
          const alpha = Math.max(0.12, Math.min(1.0, 0.15 + isCrest * 0.85));
          const size = Math.max(0.8, 1.1 + isCrest * 1.2);

          ctx.beginPath();
          ctx.arc(scrX, scrY, size, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${baseR},${baseG},${baseB},${alpha})`;
          ctx.fill();

          if (isCrest > 0.8) {
            ctx.shadowColor = `rgba(${baseR},${baseG},${baseB},0.6)`;
            ctx.shadowBlur = 5;
          } else {
            ctx.shadowBlur = 0;
          }
        }

        // Draw central core ring border
        ctx.beginPath();
        ctx.arc(centerX, centerY, INNER_RADIUS - 4, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${baseR},${baseG},${baseB},0.35)`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
      canvas.removeEventListener("mousemove", handleMouseMove);
      canvas.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, [activeMode, colorTheme, speedMultiplier]);

  return (
    <section className="relative w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-[#e9eef2] font-['Sora',ui-sans-serif,sans-serif]">
      {/* ── Outer Terminal Card ── */}
      <div className="relative rounded-3xl border border-white/10 bg-[rgba(6,11,18,0.7)] backdrop-blur-xl overflow-hidden shadow-[0_20px_70px_rgba(0,0,0,0.6)]">
        
        {/* Top Control Bar */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-white/10 p-5 sm:p-6 bg-black/40">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono tracking-widest text-[#5eeaf0] uppercase">
              <Activity className="w-3.5 h-3.5" />
              <span>GENERATIVE HARMONIC LAB</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-white mt-1">
              Wave Mathematics & Spatial Matrices
            </h2>
          </div>

          {/* Mode Switcher Tabs (Matches Sarthak Sharma's 01 / 02 style) */}
          <div className="flex items-center gap-2 bg-white/5 p-1 rounded-xl border border-white/10">
            <button
              onClick={() => setActiveMode("structure")}
              className={`px-4 py-2 rounded-lg text-xs font-mono font-bold transition-all duration-300 cursor-pointer ${
                activeMode === "structure"
                  ? "bg-[#5eeaf0] text-[#050a12] shadow-[0_0_15px_rgba(94,234,240,0.5)]"
                  : "text-[#8a9aa6] hover:text-white"
              }`}
            >
              01 / STRUCTURE
            </button>
            <button
              onClick={() => setActiveMode("ripples")}
              className={`px-4 py-2 rounded-lg text-xs font-mono font-bold transition-all duration-300 cursor-pointer ${
                activeMode === "ripples"
                  ? "bg-[#5eeaf0] text-[#050a12] shadow-[0_0_15px_rgba(94,234,240,0.5)]"
                  : "text-[#8a9aa6] hover:text-white"
              }`}
            >
              02 / RIPPLES
            </button>
          </div>
        </div>

        {/* ── Main Canvas & Spec Grid ── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[520px]">
          
          {/* Interactive Canvas Viewport (8 Columns) */}
          <div className="relative lg:col-span-8 min-h-[440px] sm:min-h-[520px] flex items-center justify-center bg-[#04080d]/80 cursor-crosshair group">
            <canvas ref={canvasRef} className="w-full h-full block" />

            {/* Bottom HUD tag */}
            <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-[11px] font-mono text-[#55636d] pointer-events-none">
              <span className="flex items-center gap-1.5 text-[#8fd8dd]">
                <Compass className="w-3 h-3 text-[#5eeaf0]" />
                Move cursor over grid to warp harmonics
              </span>
              <span className="uppercase tracking-widest text-[#d99a5b]">
                {activeMode === "structure" ? "ISOMETRIC 3D SINUSOID" : "POLAR CONCENTRIC ORBIT"}
              </span>
            </div>
          </div>

          {/* Side Control & Telemetry Panel (4 Columns) */}
          <div className="lg:col-span-4 border-t lg:border-t-0 lg:border-l border-white/10 p-6 sm:p-8 flex flex-col justify-between bg-black/30">
            <div>
              <span className="text-[10px] font-mono tracking-widest uppercase text-[#5eeaf0] bg-[#5eeaf0]/10 px-2.5 py-1 rounded-full border border-[#5eeaf0]/20">
                {activeMode === "structure" ? "TOPOLOGY: MATRIX 46 x 46" : "TOPOLOGY: POLAR 48 RAYS"}
              </span>

              <h3 className="text-lg font-bold text-white mt-4">
                {activeMode === "structure" ? "Continuous Spatial Sine Wave" : "Radial Shockwave Propagation"}
              </h3>

              <p className="text-xs text-[#8a9aa6] mt-2 leading-relaxed">
                {activeMode === "structure"
                  ? "Simulating continuous fluid dynamics across a 3D isometric particle mesh. Each point samples compound trigonometric harmonics to model mechanical suspension and terrain telemetry."
                  : "Concentric particle arrays simulating sonar radar pulses and acoustic echo reflections emitted from autonomous rover sensor suites."}
              </p>

              {/* Technical Spec Badges */}
              <div className="mt-6 space-y-2.5">
                <div className="flex items-center justify-between text-xs font-mono p-2.5 rounded-lg bg-white/[0.03] border border-white/5">
                  <span className="text-[#55636d]">PARTICLE COUNT</span>
                  <span className="text-[#5eeaf0] font-bold">
                    {activeMode === "structure" ? "2,116 Points" : "1,440 Points"}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs font-mono p-2.5 rounded-lg bg-white/[0.03] border border-white/5">
                  <span className="text-[#55636d]">SAMPLING RATE</span>
                  <span className="text-[#d99a5b] font-bold">60 FPS WebGL/2D</span>
                </div>
                <div className="flex items-center justify-between text-xs font-mono p-2.5 rounded-lg bg-white/[0.03] border border-white/5">
                  <span className="text-[#55636d]">INTERACTION</span>
                  <span className="text-white">Repulsion Ripple</span>
                </div>
              </div>

              {/* Color Theme Selector */}
              <div className="mt-6">
                <span className="text-xs font-mono text-[#8a9aa6] block mb-2">NEON COLOR THEME:</span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setColorTheme("cyan")}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono border transition-all cursor-pointer ${
                      colorTheme === "cyan"
                        ? "border-[#5eeaf0] bg-[#5eeaf0]/15 text-[#5eeaf0]"
                        : "border-white/10 text-[#8a9aa6] hover:border-white/20"
                    }`}
                  >
                    <span className="w-2 h-2 rounded-full bg-[#5eeaf0]" />
                    <span>Cyan</span>
                  </button>
                  <button
                    onClick={() => setColorTheme("copper")}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono border transition-all cursor-pointer ${
                      colorTheme === "copper"
                        ? "border-[#d99a5b] bg-[#d99a5b]/15 text-[#d99a5b]"
                        : "border-white/10 text-[#8a9aa6] hover:border-white/20"
                    }`}
                  >
                    <span className="w-2 h-2 rounded-full bg-[#d99a5b]" />
                    <span>Copper</span>
                  </button>
                  <button
                    onClick={() => setColorTheme("white")}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono border transition-all cursor-pointer ${
                      colorTheme === "white"
                        ? "border-white bg-white/15 text-white"
                        : "border-white/10 text-[#8a9aa6] hover:border-white/20"
                    }`}
                  >
                    <span className="w-2 h-2 rounded-full bg-white" />
                    <span>White</span>
                  </button>
                </div>
              </div>

              {/* Speed Slider */}
              <div className="mt-5">
                <div className="flex items-center justify-between text-xs font-mono text-[#8a9aa6] mb-1.5">
                  <span>WAVE FREQUENCY</span>
                  <span className="text-[#5eeaf0]">{speedMultiplier.toFixed(1)}x</span>
                </div>
                <input
                  type="range"
                  min="0.2"
                  max="2.5"
                  step="0.1"
                  value={speedMultiplier}
                  onChange={(e) => setSpeedMultiplier(parseFloat(e.target.value))}
                  className="w-full accent-[#5eeaf0] cursor-pointer"
                />
              </div>
            </div>

            <div className="pt-6 border-t border-white/10 mt-6 flex items-center justify-between text-[11px] font-mono text-[#55636d]">
              <span>ANARC GENERATIVE V1.0</span>
              <button
                onClick={() => {
                  setSpeedMultiplier(1);
                  setColorTheme("cyan");
                }}
                className="flex items-center gap-1 text-[#8a9aa6] hover:text-[#5eeaf0] transition-colors cursor-pointer"
              >
                <RefreshCw className="w-3 h-3" />
                <span>Reset</span>
              </button>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}

