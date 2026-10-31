import React, { useEffect, useRef, useState, useCallback } from "react";
import AnarcLogo from "../assets/AnarcLogo.png";

/**
 * HeroTwo - Sector / Arc Curved Scrolling
 *
 * Recreates the exact Rail Park Awwwards-style sector/arc curved carousel:
 * - Cards are arranged along a convex circular sector (arch/dome curvature).
 * - Center card is at the peak, perfectly vertical (0deg rotation).
 * - Side cards smoothly curve downwards and tilt outward along the circular perimeter.
 * - Interactive: Driven by page scroll, pointer drag/swipe, wheel, or clicking any card.
 * - Quote centered below the arc:
 *     "Behind the robotics there are people. Real people."
 *     "We're on a mission to bring intelligent machines to life."
 * - Below the quote: Official ANARC Logo badge centered with glowing cyan/copper ring.
 */

const DEFAULT_ITEMS = [
  {
    id: 1,
    title: "Sand Rover V3 Prototype",
    category: "PLANETARY SUSPENSION",
    img: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80",
    tag: "ROCKER-BOGIE",
  },
  {
    id: 2,
    title: "Autonomous Quadcopter",
    category: "AERO & 6-DOF SLAM",
    img: "https://images.unsplash.com/photo-1527977966376-1c8408f9f108?auto=format&fit=crop&w=800&q=80",
    tag: "ROS2 BRIDGE",
  },
  {
    id: 3,
    title: "Avionics Solder Bench",
    category: "LAB CRAFTSMANSHIP",
    img: "https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80",
    tag: "SMD 0402",
  },
  {
    id: 4,
    title: "Custom 4-Layer PCB",
    category: "MOTOR CONTROLLERS",
    img: "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=800&q=80",
    tag: "STM32 + CAN",
  },
  {
    id: 5,
    title: "Kinetic Armor CNC Mill",
    category: "STRUCTURAL HARDWARE",
    img: "https://images.unsplash.com/photo-1581092335397-9583fe92d232?auto=format&fit=crop&w=800&q=80",
    tag: "6061-T6 ALUM",
  },
  {
    id: 6,
    title: "3D LiDAR Odometry",
    category: "PERCEPTION & AI",
    img: "https://images.unsplash.com/photo-1508739773434-c26b3d09e071?auto=format&fit=crop&w=800&q=80",
    tag: "POINT CLOUD",
  },
  {
    id: 7,
    title: "Midnight Solder Nights",
    category: "CLUB CULTURE",
    img: "https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=800&q=80",
    tag: "NIT AGARTALA",
  },
  {
    id: 8,
    title: "National Arena Demo",
    category: "MISSION COMPLETE",
    img: "https://images.unsplash.com/photo-1535378917042-10a22c95931a?auto=format&fit=crop&w=800&q=80",
    tag: "CHAMPIONSHIP",
  },
];

export default function HeroTwo({
  eyebrow = "Behind the robotics there are people. Real people.",
  quote = "We're on a mission to bring intelligent machines to life.",
  items = DEFAULT_ITEMS,
}) {
  const containerRef = useRef(null);
  const trackRef = useRef(null);

  // Floating rotation offset (in card index units)
  const [offset, setOffset] = useState(0);
  const offsetRef = useRef(0);
  const targetOffsetRef = useRef(0);
  const isDraggingRef = useRef(false);
  const startXRef = useRef(0);
  const startOffsetRef = useRef(0);
  const lastXRef = useRef(0);
  const velocityRef = useRef(0);
  const [activeIdx, setActiveIdx] = useState(0);

  // Responsive dimensions for the sector curvature
  const [dimensions, setDimensions] = useState({
    radius: 1300,
    angleStep: 13, // degrees per card
    cardWidth: 260,
    cardHeight: 350,
  });

  // Update geometry on resize
  useEffect(() => {
    const handleResize = () => {
      const w = window.innerWidth;
      if (w < 640) {
        setDimensions({
          radius: 750,
          angleStep: 16.5,
          cardWidth: 190,
          cardHeight: 250,
        });
      } else if (w < 1024) {
        setDimensions({
          radius: 1050,
          angleStep: 14.5,
          cardWidth: 230,
          cardHeight: 310,
        });
      } else {
        setDimensions({
          radius: 1350,
          angleStep: 13,
          cardWidth: 270,
          cardHeight: 360,
        });
      }
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // ── Page Scroll Coupling ──
  // As the user scrolls down through this section, cards rotate along the sector arc
  useEffect(() => {
    const handleScroll = () => {
      if (isDraggingRef.current || !containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const H = window.innerHeight;
      const totalScrollable = rect.height - H;
      if (totalScrollable <= 0) return;

      if (rect.top <= 0 && rect.top >= -totalScrollable) {
        const progress = -rect.top / totalScrollable; // 0 to 1
        const maxOffset = items.length - 1;
        targetOffsetRef.current = progress * maxOffset;
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [items.length]);

  // ── Physics LERP animation loop ──
  useEffect(() => {
    let animId;

    const loop = () => {
      if (!isDraggingRef.current) {
        // Apply inertia decay if dragging just ended
        if (Math.abs(velocityRef.current) > 0.001) {
          targetOffsetRef.current += velocityRef.current;
          velocityRef.current *= 0.92;
        }

        // Clamp or wrap target offset
        targetOffsetRef.current = Math.max(
          -0.5,
          Math.min(items.length - 0.5, targetOffsetRef.current)
        );

        // Smoothly interpolate towards target
        offsetRef.current += (targetOffsetRef.current - offsetRef.current) * 0.12;
      }

      setOffset(offsetRef.current);
      setActiveIdx(Math.round(offsetRef.current));

      animId = requestAnimationFrame(loop);
    };

    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, [items.length]);

  // ── Pointer Drag / Swipe Interaction ──
  const handlePointerDown = (e) => {
    isDraggingRef.current = true;
    startXRef.current = e.clientX || (e.touches && e.touches[0].clientX) || 0;
    startOffsetRef.current = offsetRef.current;
    lastXRef.current = startXRef.current;
    velocityRef.current = 0;
  };

  const handlePointerMove = useCallback(
    (e) => {
      if (!isDraggingRef.current) return;
      const currentX = e.clientX || (e.touches && e.touches[0].clientX) || 0;
      const deltaX = currentX - lastXRef.current;
      lastXRef.current = currentX;

      // Sensitivity: ~200px drag = 1 card rotation
      const cardDragSens = 180;
      const offsetDelta = -deltaX / cardDragSens;
      velocityRef.current = offsetDelta;

      offsetRef.current += offsetDelta;
      targetOffsetRef.current = offsetRef.current;
    },
    []
  );

  const handlePointerUp = () => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
  };

  // Wheel interaction inside container
  const handleWheel = (e) => {
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
      e.preventDefault();
      targetOffsetRef.current += e.deltaX * 0.004;
    }
  };

  // Click on a specific card to glide it directly to center
  const handleCardClick = (idx) => {
    targetOffsetRef.current = idx;
  };

  return (
    <section
      ref={containerRef}
      className="relative w-full h-[230vh] bg-transparent text-[#e9eef2] font-['Sora',ui-sans-serif,sans-serif] overflow-hidden select-none"
    >
      {/* ── Sticky Pinned Sector Stage ── */}
      <div
        className="sticky top-0 h-screen w-full overflow-hidden flex flex-col justify-between items-center py-6 sm:py-8 px-4"
        onWheel={handleWheel}
      >
        {/* Subtle Cyber Grid & Ambient Lighting */}
        <div
          className="absolute inset-0 opacity-[0.03] pointer-events-none"
          style={{
            backgroundImage: `linear-gradient(#5eeaf0 1px, transparent 1px), linear-gradient(90deg, #5eeaf0 1px, transparent 1px)`,
            backgroundSize: "32px 32px",
          }}
        />
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[700px] h-[350px] bg-gradient-to-b from-[#5eeaf0]/10 via-[#d99a5b]/5 to-transparent rounded-full blur-[100px] pointer-events-none" />

        {/* ─────────────────────────────────────────────────────────────
            1. THE CURVED SECTOR ARC (Rail Park Arc Geometry)
        ───────────────────────────────────────────────────────────── */}
        <div
          ref={trackRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
          className="relative w-full flex-1 flex items-start justify-center cursor-grab active:cursor-grabbing overflow-visible touch-none pt-4 sm:pt-6"
        >
          {items.map((item, idx) => {
            // k: distance from current active center
            const k = idx - offset;
            const angleDeg = k * dimensions.angleStep;
            const angleRad = (angleDeg * Math.PI) / 180;

            // Circular Arc coordinates:
            // Center is apex (y = 0), side cards drop downwards as y = R*(1 - cos(theta))
            const x = dimensions.radius * Math.sin(angleRad);
            const y = dimensions.radius * (1 - Math.cos(angleRad));

            // Visible range: hide cards that rotate too far off screen
            const isVisible = Math.abs(angleDeg) < 62;
            const isCenter = Math.abs(k) < 0.55;
            const distFromCenter = Math.min(1, Math.abs(k));

            if (!isVisible) return null;

            return (
              <div
                key={item.id}
                onClick={() => handleCardClick(idx)}
                className={`absolute will-change-transform transition-shadow duration-300 rounded-[20px] sm:rounded-[24px] overflow-hidden border cursor-pointer ${
                  isCenter
                    ? "border-[rgba(94,234,240,0.7)] shadow-[0_20px_50px_rgba(0,0,0,0.85),0_0_30px_rgba(94,234,240,0.3)] z-30 scale-[1.02]"
                    : "border-white/15 shadow-[0_12px_35px_rgba(0,0,0,0.65)] hover:border-white/40 z-10 hover:scale-[1.01]"
                }`}
                style={{
                  width: `${dimensions.cardWidth}px`,
                  height: `${dimensions.cardHeight}px`,
                  transform: `translate3d(${x}px, ${y}px, 0) rotate(${angleDeg}deg)`,
                  transformOrigin: "center top",
                  opacity: Math.max(0.25, 1 - Math.pow(distFromCenter, 1.8) * 0.75),
                  filter: isCenter
                    ? "brightness(1.05) contrast(1.02)"
                    : `brightness(${0.85 - distFromCenter * 0.15}) contrast(0.95)`,
                }}
              >
                {/* Photo Image */}
                <div className="relative w-full h-full bg-[#080d14]">
                  <img
                    src={item.img}
                    alt={item.title}
                    className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                    loading="lazy"
                    onError={(e) => {
                      // Fallback stylish cyber backdrop if image network fails
                      e.currentTarget.style.display = "none";
                    }}
                  />

                  {/* Gradient Dark Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent pointer-events-none" />

                  {/* Top-Right Badge Tag */}
                  <div className="absolute top-3 right-3 px-2 py-0.5 rounded-full bg-black/60 backdrop-blur-md border border-white/20 text-[9px] font-mono text-[#8fd8dd] font-semibold tracking-wider uppercase">
                    {item.tag}
                  </div>

                  {/* Card Bottom Info Overlay */}
                  <div className="absolute bottom-0 left-0 right-0 p-3.5 sm:p-4 text-left pointer-events-none">
                    <span className="block font-mono text-[9px] text-[#5eeaf0] font-bold tracking-widest uppercase mb-1">
                      {item.category}
                    </span>
                    <h4 className="text-sm sm:text-base font-bold text-white tracking-tight leading-snug drop-shadow-md">
                      {item.title}
                    </h4>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* ─────────────────────────────────────────────────────────────
            2. QUOTE & ANARC LOGO (Centered exactly as in Rail Park)
        ───────────────────────────────────────────────────────────── */}
        <div className="relative z-40 text-center max-w-4xl mx-auto px-4 mt-2 mb-3 flex flex-col items-center">
          
          {/* Eyebrow: "Behind the Rail Park there are people. Real people." */}
          <div className="inline-flex items-center gap-2 mb-2 sm:mb-2.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#5eeaf0] animate-ping" />
            <p className="font-mono text-xs sm:text-sm text-[#8fd8dd] tracking-wider font-medium">
              {eyebrow}
            </p>
          </div>

          {/* Main Headline Quote: "We're on a mission to bring the Rail Park to life." */}
          <h2 className="text-2xl sm:text-4xl md:text-[44px] font-extrabold tracking-tight text-white leading-[1.2] max-w-3xl mx-auto drop-shadow-lg">
            We’re on a mission to{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#5eeaf0] via-[#38bdf8] to-[#f2b26a]">
              bring robotics to life.
            </span>
          </h2>

          {/* ─────────────────────────────────────────────────────────────
              3. ANARC LOGO AT THE CENTER BELOW THE QUOTE
          ───────────────────────────────────────────────────────────── */}
          <div className="mt-4 sm:mt-5 flex flex-col items-center group cursor-pointer">
            <div className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-black/75 border-2 border-[rgba(94,234,240,0.5)] p-2.5 shadow-[0_0_30px_rgba(94,234,240,0.35),inset_0_0_15px_rgba(94,234,240,0.2)] backdrop-blur-xl flex items-center justify-center transition-all duration-300 group-hover:scale-110 group-hover:border-[#5eeaf0] group-hover:shadow-[0_0_45px_rgba(94,234,240,0.6)]">
              <img
                src={AnarcLogo}
                alt="ANARC Logo"
                className="w-full h-full object-contain filter drop-shadow-[0_0_8px_rgba(94,234,240,0.6)]"
              />
            </div>

            {/* Subtle Brand Tag Below Logo */}
            <span className="font-mono text-[9px] sm:text-[10px] text-[#8fd8dd] tracking-[0.25em] uppercase font-bold mt-2">
              ANARC · NIT AGARTALA
            </span>
            <span className="font-mono text-[8px] text-[#55636d] tracking-widest uppercase">
              EST. 2017 · ROBOTICS CLUB
            </span>
          </div>

          {/* Micro Telemetry Drag/Scroll Guide */}
          <div className="mt-2 text-[10px] font-mono text-[#55636d] tracking-wider uppercase flex items-center gap-2">
            <span>← Drag or scroll to orbit builds →</span>
          </div>

        </div>

      </div>
    </section>
  );
}
