import React, { useEffect, useRef, useState } from "react";
import {
  Code2,
  Cpu,
  Brain,
  Crosshair,
  Terminal,
  Zap,
  RefreshCw,
  Boxes,
} from "lucide-react";
import AnarcLogo from "../../assets/AnarcLogo.png";

/**
 * TeamsBentoConvergence
 *
 * 100% Scroll-Pinned Symmetrical Collision & Convergence:
 * - 100th cm (entry at bottom of screen):
 *   User sees Robotics Disciplines on the LEFT (-38vw) and ANARC logo + name on the RIGHT (+38vw).
 * - As you scroll towards 150th cm (approaching center):
 *   Both travel horizontally towards the horizontal center in direct, fluid sync with scrolling.
 * - At 150th cm (centered & pinned):
 *   THEY COLLIDE! Localized cyan shockwave ring & optic core flash burst at the center.
 *   The big box locks in the middle, expanded into the full-width Bento command panel with
 *   small department boxes inside (Developer Team, Embedded Team, ML & AI Team, Mechanical Team),
 *   each with different heights and widths!
 * - Scrolling away towards 200th cm (or scrolling back up towards 100th cm):
 *   They smoothly separate and return back to their original separate state on the left and right!
 * - Every time they re-converge, a new randomized layout preset generates different heights and widths!
 */

const LAYOUT_PRESETS = [
  // Preset 0: Dev wide hero, Embedded tall, ML compact, Mechanical wide
  [
    { colSpan: "lg:col-span-7", minH: "min-h-[175px] sm:min-h-[190px]", heightClass: "lg:min-h-[200px]" },
    { colSpan: "lg:col-span-5", minH: "min-h-[210px] sm:min-h-[225px]", heightClass: "lg:min-h-[235px]" },
    { colSpan: "lg:col-span-5", minH: "min-h-[165px] sm:min-h-[175px]", heightClass: "lg:min-h-[185px]" },
    { colSpan: "lg:col-span-7", minH: "min-h-[190px] sm:min-h-[205px]", heightClass: "lg:min-h-[215px]" },
  ],
  // Preset 1: Embedded wide hero, Dev compact, ML prominent, Mechanical compact
  [
    { colSpan: "lg:col-span-4", minH: "min-h-[165px] sm:min-h-[180px]", heightClass: "lg:min-h-[185px]" },
    { colSpan: "lg:col-span-8", minH: "min-h-[210px] sm:min-h-[225px]", heightClass: "lg:min-h-[235px]" },
    { colSpan: "lg:col-span-7", minH: "min-h-[200px] sm:min-h-[215px]", heightClass: "lg:min-h-[220px]" },
    { colSpan: "lg:col-span-5", minH: "min-h-[160px] sm:min-h-[175px]", heightClass: "lg:min-h-[180px]" },
  ],
  // Preset 2: Asymmetric diagonal staggering
  [
    { colSpan: "lg:col-span-8", minH: "min-h-[205px] sm:min-h-[220px]", heightClass: "lg:min-h-[230px]" },
    { colSpan: "lg:col-span-4", minH: "min-h-[160px] sm:min-h-[170px]", heightClass: "lg:min-h-[175px]" },
    { colSpan: "lg:col-span-5", minH: "min-h-[190px] sm:min-h-[205px]", heightClass: "lg:min-h-[210px]" },
    { colSpan: "lg:col-span-7", minH: "min-h-[175px] sm:min-h-[185px]", heightClass: "lg:min-h-[195px]" },
  ],
  // Preset 3: ML perception wide spotlight, Dev tall
  [
    { colSpan: "lg:col-span-5", minH: "min-h-[200px] sm:min-h-[215px]", heightClass: "lg:min-h-[225px]" },
    { colSpan: "lg:col-span-7", minH: "min-h-[165px] sm:min-h-[175px]", heightClass: "lg:min-h-[180px]" },
    { colSpan: "lg:col-span-4", minH: "min-h-[170px] sm:min-h-[185px]", heightClass: "lg:min-h-[190px]" },
    { colSpan: "lg:col-span-8", minH: "min-h-[205px] sm:min-h-[220px]", heightClass: "lg:min-h-[230px]" },
  ],
  // Preset 4: Balanced dual columns with uneven heights
  [
    { colSpan: "lg:col-span-6", minH: "min-h-[210px] sm:min-h-[225px]", heightClass: "lg:min-h-[230px]" },
    { colSpan: "lg:col-span-6", minH: "min-h-[165px] sm:min-h-[175px]", heightClass: "lg:min-h-[180px]" },
    { colSpan: "lg:col-span-7", minH: "min-h-[175px] sm:min-h-[185px]", heightClass: "lg:min-h-[190px]" },
    { colSpan: "lg:col-span-5", minH: "min-h-[200px] sm:min-h-[215px]", heightClass: "lg:min-h-[220px]" },
  ],
  // Preset 5: Mechanical & Embedded wide foundation
  [
    { colSpan: "lg:col-span-5", minH: "min-h-[165px] sm:min-h-[175px]", heightClass: "lg:min-h-[180px]" },
    { colSpan: "lg:col-span-7", minH: "min-h-[195px] sm:min-h-[210px]", heightClass: "lg:min-h-[215px]" },
    { colSpan: "lg:col-span-8", minH: "min-h-[210px] sm:min-h-[225px]", heightClass: "lg:min-h-[230px]" },
    { colSpan: "lg:col-span-4", minH: "min-h-[165px] sm:min-h-[175px]", heightClass: "lg:min-h-[180px]" },
  ],
];

export default function TeamsBentoConvergence() {
  const sectionRef = useRef(null);
  const hadCollisionRef = useRef(false);
  const hasSeparatedRef = useRef(true);

  // Convergence: 0.00 (separated on left & right) -> 1.00 (collided in center & expanded)
  const [convergence, setConvergence] = useState(0);
  const [hoveredTeam, setHoveredTeam] = useState(null);
  const [layoutSeed, setLayoutSeed] = useState(() => Math.floor(Math.random() * LAYOUT_PRESETS.length));
  const [impactFlash, setImpactFlash] = useState(false);

  const currentLayout = LAYOUT_PRESETS[layoutSeed % LAYOUT_PRESETS.length];

  // ── 100% Scroll-Pinned Continuous Convergence Calculation ──
  useEffect(() => {
    const updateConvergence = () => {
      if (!sectionRef.current) return;
      const rect = sectionRef.current.getBoundingClientRect();
      const H = window.innerHeight || 800;
      const pinnedDistance = rect.height - H;
      if (pinnedDistance <= 0) return;

      let c = 0;

      if (rect.top >= H) {
        // 1. Far above section (100th cm not reached yet): fully separated
        c = 0;
      } else if (rect.top > 0) {
        // 2. Entering from bottom of screen (100th cm -> 150th cm):
        // As user scrolls, rect.top moves from H down to 0
        const approachProgress = (H - rect.top) / H; // 0.0 to 1.0
        c = Math.pow(approachProgress, 1.15);
      } else if (rect.top >= -pinnedDistance) {
        // 3. In the pinned viewing zone (150th cm):
        const pinnedProgress = -rect.top / pinnedDistance; // 0.0 to 1.0

        if (pinnedProgress <= 0.65) {
          // Centered & Hold: 100% COLLIDED & EXPANDED
          c = 1.0;
        } else {
          // Leaving towards 200th cm: smoothly separate back to left & right
          const exitRatio = (pinnedProgress - 0.65) / 0.35;
          c = Math.max(0, 1.0 - Math.pow(exitRatio, 1.2));
        }
      } else {
        // 4. Scrolled completely past 200th cm: separated
        c = 0;
      }

      const clampedC = Math.max(0, Math.min(1, c));

      // Trigger localized collision shockwave & flash right at collision moment
      if (clampedC >= 0.75 && !hadCollisionRef.current) {
        hadCollisionRef.current = true;
        setImpactFlash(true);
        setTimeout(() => setImpactFlash(false), 400);
      } else if (clampedC < 0.35) {
        hadCollisionRef.current = false;
      }

      // Automatically randomize layout preset every time elements separate
      if (clampedC <= 0.15) {
        if (!hasSeparatedRef.current) {
          hasSeparatedRef.current = true;
          setLayoutSeed((prev) => (prev + 1 + Math.floor(Math.random() * 3)) % LAYOUT_PRESETS.length);
        }
      } else if (clampedC >= 0.60) {
        hasSeparatedRef.current = false;
      }

      setConvergence(clampedC);
    };

    window.addEventListener("scroll", updateConvergence, { passive: true });
    window.addEventListener("resize", updateConvergence, { passive: true });
    document.addEventListener("scroll", updateConvergence, { passive: true });

    // Initial check on mount
    updateConvergence();

    return () => {
      window.removeEventListener("scroll", updateConvergence);
      window.removeEventListener("resize", updateConvergence);
      document.removeEventListener("scroll", updateConvergence);
    };
  }, []);

  // Manual Layout Randomizer
  const handleShuffle = (e) => {
    e.stopPropagation();
    setLayoutSeed((prev) => (prev + 1) % LAYOUT_PRESETS.length);
  };

  // ── Symmetrical Horizontal Travel & Scale ──
  const travelEase = Math.min(1, convergence / 0.75);
  const leftX = (1 - travelEase) * -38; // -38vw -> 0vw (center)
  const rightX = (1 - travelEase) * 38; // +38vw -> 0vw (center)

  // Container width expansion from compact box (370px) to full command panel (1180px)
  const expandProgress = Math.min(1, Math.max(0, (convergence - 0.65) / 0.35));
  const easeExpand = 1 - Math.pow(1 - expandProgress, 3);

  // When convergence >= 0.70, it is officially COLLIDED & EXPANDED
  const isCollided = convergence >= 0.70;
  const cardsOpacity = Math.min(1, Math.max(0, (convergence - 0.68) / 0.32));

  // The right logo merges into the container header when collided
  const rightLogoOpacity = Math.max(0, 1 - (convergence - 0.62) / 0.16);

  // ── ANARC Robotics Club Core Departments ──
  const departments = [
    {
      id: "dev",
      name: "DEVELOPER TEAM",
      category: "CORE SOFTWARE & TELEMETRY",
      icon: <Code2 className="w-4 h-4 text-[#5eeaf0]" />,
      watermark: <Terminal className="w-20 h-20 text-[#5eeaf0]" />,
      desc: "Architecting ground-station telemetry cockpits, ultra-low latency WebSocket streams, ROS2 bridges, and mission-critical rover control software.",
      footerLead: "SYS_WEBSOCKET: 2.4GHz STREAMING",
      pills: ["React", "TypeScript", "ROS2 Bridge", "WebSockets"],
      accent: "#5eeaf0",
      layout: currentLayout[0],
    },
    {
      id: "embedded",
      name: "EMBEDDED TEAM",
      category: "AVIONICS & MICRO-CONTROLS",
      icon: <Zap className="w-4 h-4 text-[#f2b26a]" />,
      watermark: <Cpu className="w-20 h-20 text-[#f2b26a]" />,
      desc: "Fabricating multi-layer custom PCBs, motor controllers, sensor fusion (IMU, wheel encoders), CAN-bus topologies, and fail-safe power distribution.",
      footerLead: "CAN BUS · SPI 400kHz · PWM STABLE",
      pills: ["STM32", "ESP32", "FreeRTOS", "KiCad"],
      accent: "#f2b26a",
      layout: currentLayout[1],
    },
    {
      id: "ml",
      name: "ML & AI TEAM",
      category: "PERCEPTION & SPATIAL SLAM",
      icon: <Brain className="w-4 h-4 text-[#5eeaf0]" />,
      watermark: <Brain className="w-20 h-20 text-[#5eeaf0]" />,
      desc: "Training edge computer vision models, LiDAR 3D odometry (SLAM), dynamic obstacle avoidance vectors, and autonomous waypoint trajectory navigation.",
      footerLead: "YOLOv8 Edge: 48 FPS · SLAM 98.6%",
      pills: ["PyTorch", "ROS 2", "OpenCV", "TensorRT"],
      accent: "#5eeaf0",
      layout: currentLayout[2],
    },
    {
      id: "mechanical",
      name: "MECHANICAL TEAM",
      category: "KINEMATICS & STRUCTURAL CHASSIS",
      icon: <Crosshair className="w-4 h-4 text-[#8fd8dd]" />,
      watermark: <Crosshair className="w-20 h-20 text-[#8fd8dd]" />,
      desc: "Engineering rocker-bogie planetary suspensions, CNC aluminum load frames, high-torque gearboxes, combat kinetic armor, and rapid additive prototyping.",
      footerLead: "CAD TOLERANCE: ±0.05mm · 450N LOAD",
      pills: ["SolidWorks", "ANSYS FEA", "CNC Mill", "3D Print"],
      accent: "#8fd8dd",
      layout: currentLayout[3],
    },
  ];

  return (
    <section
      ref={sectionRef}
      className="relative w-full h-[220vh] bg-transparent text-[#e9eef2] font-['Sora',ui-sans-serif,sans-serif] overflow-hidden select-none"
    >
      {/* ── Sticky Viewport (Locks in center from 100th cm to 200th cm) ── */}
      <div className="sticky top-0 h-screen w-full overflow-hidden flex flex-col justify-center items-center px-4 sm:px-6 lg:px-8">
        
        <div className="relative w-full max-w-7xl mx-auto flex items-center justify-center">

          {/* 1. LEFT BOX: Starts on Left (-38vw), glides smoothly to center, collides & expands */}
          <div
            className="relative z-10 flex items-center justify-center will-change-transform transition-transform duration-100 ease-out"
            style={{
              transform: `translate3d(${leftX}vw, 0, 0)`,
              width: `calc(min(370px, 86vw) + (min(1180px, 94vw) - min(370px, 86vw)) * ${easeExpand})`,
              maxWidth: "1180px",
            }}
          >
            {/* The Main Glass Container */}
            <div
              className={`relative w-full overflow-hidden rounded-[24px] sm:rounded-[32px] border transition-all duration-300 backdrop-blur-2xl ${
                isCollided
                  ? "border-[rgba(94,234,240,0.45)] shadow-[0_25px_80px_rgba(0,0,0,0.88),0_0_50px_rgba(94,234,240,0.22)] bg-[rgba(8,13,20,0.96)]"
                  : "border-white/15 shadow-[0_15px_45px_rgba(0,0,0,0.6)] bg-[rgba(9,14,21,0.88)]"
              } p-4 sm:p-6 lg:p-7 flex flex-col justify-between`}
            >
              {/* Corner CAD drafting brackets */}
              <div className="absolute top-3 left-3 w-3 h-3 border-t-2 border-l-2 border-[#5eeaf0]/40 pointer-events-none" />
              <div className="absolute top-3 right-3 w-3 h-3 border-t-2 border-r-2 border-[#5eeaf0]/40 pointer-events-none" />
              <div className="absolute bottom-3 left-3 w-3 h-3 border-b-2 border-l-2 border-[#5eeaf0]/40 pointer-events-none" />
              <div className="absolute bottom-3 right-3 w-3 h-3 border-b-2 border-r-2 border-[#5eeaf0]/40 pointer-events-none" />

              {/* Cyber matrix background grid */}
              <div
                className="absolute inset-0 opacity-[0.035] pointer-events-none"
                style={{
                  backgroundImage: `linear-gradient(#5eeaf0 1px, transparent 1px), linear-gradient(90deg, #5eeaf0 1px, transparent 1px)`,
                  backgroundSize: "24px 24px",
                }}
              />

              {/* ── SEPARATED STATE (100th cm & 200th cm): Robotics Disciplines Hub ── */}
              {!isCollided && (
                <div className="flex flex-col items-center justify-center py-7 sm:py-9 text-center">
                  {/* Glowing Futuristic Icon Hub */}
                  <div className="relative w-13 h-13 sm:w-15 sm:h-15 rounded-2xl bg-black/60 border border-[rgba(94,234,240,0.4)] p-3 mb-2.5 shadow-[0_0_25px_rgba(94,234,240,0.3)] flex items-center justify-center">
                    <Boxes className="w-6 h-6 text-[#5eeaf0] animate-pulse" />
                    <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-[#5eeaf0] shadow-[0_0_8px_#5eeaf0]" />
                  </div>

                  <span className="font-mono text-[9px] sm:text-[10px] text-[#8fd8dd] font-bold tracking-[0.25em] uppercase mb-1">
                    INTERDISCIPLINARY CORES
                  </span>

                  <h3 className="font-['DM_Mono',monospace] font-extrabold tracking-[0.2em] text-lg sm:text-xl text-white">
                    ROBOTICS <span className="text-[#5eeaf0] drop-shadow-[0_0_10px_#5eeaf0]">DISCIPLINES</span>
                  </h3>

                  {/* Division Pills */}
                  <div className="flex flex-wrap items-center justify-center gap-1.5 mt-2.5 max-w-[280px]">
                    <span className="px-2 py-0.5 rounded text-[9px] font-mono text-[#5eeaf0] bg-[#5eeaf0]/10 border border-[#5eeaf0]/30 tracking-wider">
                      SOFTWARE
                    </span>
                    <span className="px-2 py-0.5 rounded text-[9px] font-mono text-[#f2b26a] bg-[#f2b26a]/10 border border-[#f2b26a]/30 tracking-wider">
                      EMBEDDED
                    </span>
                    <span className="px-2 py-0.5 rounded text-[9px] font-mono text-[#5eeaf0] bg-[#5eeaf0]/10 border border-[#5eeaf0]/30 tracking-wider">
                      AI & SLAM
                    </span>
                    <span className="px-2 py-0.5 rounded text-[9px] font-mono text-[#8fd8dd] bg-[#8fd8dd]/10 border border-[#8fd8dd]/30 tracking-wider">
                      MECHANICAL
                    </span>
                  </div>

                  <span className="font-mono text-[9px] text-[#6b7c8a] tracking-wider uppercase mt-2.5">
                    [ 4 Specialized Divisions · Ready to Unite ]
                  </span>
                </div>
              )}

              {/* ── COLLIDED STATE (150th cm): Formed in Center with Small Boxes ── */}
              {isCollided && (
                <div className="relative z-20 flex flex-col items-center text-center w-full">
                  
                  {/* Central Identity Header */}
                  <div className="flex flex-wrap items-center justify-between w-full pb-3 border-b border-white/10 gap-2.5">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-black/60 border border-[rgba(94,234,240,0.5)] p-1.5 shadow-[0_0_20px_rgba(94,234,240,0.35)] flex items-center justify-center">
                        <img
                          src={AnarcLogo}
                          alt="ANARC Logo"
                          className="w-full h-full object-contain filter drop-shadow-[0_0_8px_rgba(94,234,240,0.6)]"
                        />
                      </div>
                      <div className="text-left">
                        <h3 className="font-['DM_Mono',monospace] font-extrabold tracking-[0.25em] text-lg sm:text-xl text-white leading-none">
                          ANAR<span className="text-[#5eeaf0] drop-shadow-[0_0_8px_#5eeaf0]">C</span>
                        </h3>
                        <span className="font-mono text-[9px] text-[#8fd8dd] tracking-widest uppercase">
                          NIT AGARTALA ROBOTICS CLUB
                        </span>
                      </div>
                    </div>

                    {/* Slogan */}
                    <div className="text-right hidden sm:block">
                      <p className="font-['Sora',sans-serif] text-xs sm:text-sm font-bold text-white tracking-tight">
                        Different Minds. Different Disciplines.{" "}
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#5eeaf0] via-[#38bdf8] to-[#d99a5b]">
                          One ANARC.
                        </span>
                      </p>
                      <span className="font-mono text-[9px] text-[#6b7c8a] tracking-wider uppercase">
                        All Specialized Divisions Connected
                      </span>
                    </div>

                    {/* Different Layout Shuffle Button */}
                    <button
                      onClick={handleShuffle}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-white/10 bg-black/40 hover:border-[#5eeaf0]/40 text-[10px] font-mono text-[#8a9aa6] hover:text-[#5eeaf0] transition-colors cursor-pointer"
                      title="Generate new heights and widths"
                    >
                      <RefreshCw className="w-3 h-3 text-[#5eeaf0]" />
                      <span>Different Layout</span>
                    </button>
                  </div>

                  {/* ── SMALL BOXES: Bento Grid of ANARC Departments with Varied Heights & Widths ── */}
                  <div
                    className="relative z-20 mt-4 grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-4 w-full transition-opacity duration-300"
                    style={{
                      opacity: cardsOpacity,
                    }}
                  >
                    {departments.map((dept, idx) => (
                      <div
                        key={dept.id + layoutSeed}
                        onMouseEnter={() => setHoveredTeam(dept.id)}
                        onMouseLeave={() => setHoveredTeam(null)}
                        className={`group relative rounded-2xl border transition-all duration-300 p-4 sm:p-4.5 ${dept.layout.colSpan} ${dept.layout.minH} ${dept.layout.heightClass} flex flex-col justify-between overflow-hidden text-left ${
                          hoveredTeam === dept.id
                            ? "border-[#5eeaf0] bg-[rgba(12,22,34,0.96)] shadow-[0_0_30px_rgba(94,234,240,0.25)] scale-[1.01]"
                            : "border-white/10 bg-[rgba(9,15,22,0.72)] hover:border-white/30"
                        }`}
                        style={{
                          animation: "fadeInUp 0.35s ease-out both",
                          animationDelay: `${idx * 50}ms`,
                        }}
                      >
                        {/* Background Watermark Icon */}
                        <div className="absolute right-2.5 top-2.5 opacity-10 group-hover:opacity-20 transition-opacity pointer-events-none">
                          {dept.watermark}
                        </div>

                        <div>
                          {/* Header: Icon + Category + Name */}
                          <div className="flex items-center justify-between gap-2.5 mb-2">
                            <div className="flex items-center gap-2">
                              <div
                                className="flex items-center justify-center w-7 h-7 rounded-lg border bg-black/50"
                                style={{ borderColor: `${dept.accent}40` }}
                              >
                                {dept.icon}
                              </div>
                              <div>
                                <span
                                  className="block font-mono text-[9px] tracking-widest uppercase font-bold"
                                  style={{ color: dept.accent }}
                                >
                                  {dept.category}
                                </span>
                                <h4 className="text-sm sm:text-base font-bold text-white tracking-tight group-hover:text-[#5eeaf0] transition-colors leading-snug">
                                  {dept.name}
                                </h4>
                              </div>
                            </div>
                          </div>

                          {/* Description */}
                          <p className="text-xs sm:text-[13px] text-[#9eb2be] leading-relaxed mb-2 line-clamp-3">
                            {dept.desc}
                          </p>
                        </div>

                        {/* Footer with telemetry status and tech pills */}
                        <div className="pt-2 border-t border-white/10 flex flex-wrap items-center justify-between gap-1.5 mt-auto">
                          <span
                            className="font-mono text-[9px] sm:text-[10px]"
                            style={{ color: dept.accent }}
                          >
                            {dept.footerLead}
                          </span>
                          <div className="flex items-center gap-1">
                            {dept.pills.map((t) => (
                              <span
                                key={t}
                                className="px-1.5 py-0.5 rounded text-[9px] font-mono text-[#a6b6c2] bg-white/5 border border-white/10"
                              >
                                {t}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                </div>
              )}

              {/* Bottom Footer Status */}
              <div className="relative z-20 flex items-center justify-between pt-3 mt-1.5 border-t border-white/10 text-[9px] sm:text-[10px] font-mono text-[#55636d]">
                <span>ANARC HARDWARE & SOFTWARE CONVERGENCE</span>
                <span className="text-[#8fd8dd]">
                  {convergence < 0.25
                    ? "Scroll to converge divisions"
                    : convergence < 0.70
                    ? "Converging to center..."
                    : "4 Core Divisions Synchronized"}
                </span>
              </div>

            </div>
          </div>

          {/* 2. RIGHT: CLUB NAME & ANARC LOGO (Starts at +38vw, travels to 0vw) */}
          {rightLogoOpacity > 0 && (
            <div
              className="absolute z-20 pointer-events-none flex flex-col items-center justify-center will-change-transform transition-transform duration-100 ease-out"
              style={{
                transform: `translate3d(${rightX}vw, 0, 0)`,
                opacity: rightLogoOpacity,
              }}
            >
              <div className="relative flex flex-col items-center justify-center p-5 sm:p-6 rounded-3xl bg-[rgba(9,14,21,0.85)] border border-[rgba(94,234,240,0.4)] shadow-[0_0_35px_rgba(94,234,240,0.25)] backdrop-blur-xl">
                <div className="w-18 h-18 sm:w-22 sm:h-22 rounded-2xl bg-black/60 border border-[rgba(94,234,240,0.5)] p-2.5 mb-2 shadow-[0_0_20px_rgba(94,234,240,0.4)] flex items-center justify-center">
                  <img
                    src={AnarcLogo}
                    alt="ANARC Logo"
                    className="w-full h-full object-contain filter drop-shadow-[0_0_10px_rgba(94,234,240,0.6)]"
                  />
                </div>
                <h3 className="font-['DM_Mono',monospace] font-extrabold tracking-[0.3em] text-xl sm:text-2xl text-white">
                  ANAR<span className="text-[#5eeaf0] drop-shadow-[0_0_10px_#5eeaf0]">C</span>
                </h3>
                <span className="font-mono text-[9px] text-[#8fd8dd] tracking-widest uppercase mt-1">
                  NIT AGARTALA ROBOTICS
                </span>
              </div>
            </div>
          )}

          {/* ── COLLISION SHOCKWAVE & OPTIC FLASH (Localized at Center) ── */}
          {impactFlash && (
            <>
              <div
                className="absolute z-30 rounded-full border-2 border-[#5eeaf0] pointer-events-none animate-ping"
                style={{
                  width: "280px",
                  height: "280px",
                  boxShadow: "0 0 60px #5eeaf0, inset 0 0 40px #5eeaf0",
                }}
              />
              <div
                className="absolute z-40 rounded-full bg-white pointer-events-none"
                style={{
                  width: "140px",
                  height: "140px",
                  filter: "blur(18px)",
                  boxShadow: "0 0 80px #5eeaf0, 0 0 120px #ffffff",
                }}
              />
            </>
          )}

        </div>

      </div>
    </section>
  );
}
