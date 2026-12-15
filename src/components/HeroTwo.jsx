import React, { useEffect, useRef, useState, useCallback } from "react";
import AnarcLogo from "../assets/AnarcLogo.png";
const imageLink1 = "https://drive.google.com/file/d/1tbKUANUI8NKu_05ARA8DH6ScyScPS4i6/view?usp=sharing"

/**
 * HeroTwo - Sector / Arc Curved Scrolling
 *
 * Specific Scroll Interaction:
 * - When cursor is ON THE CARDS:
 *     Scrolling the mouse wheel rotates the sector arc cards (main page scroll is prevented).
 * - When cursor is OUTSIDE THE CARDS:
 *     Normal mouse wheel scrolling scrolls the main web page up and down.
 * - Dragging/swiping on the cards also smoothly orbits the cards.
 * - Clicking any card centers it.
 * - Below the curved arc:
 *     "Behind the robotics there are people. Real people."
 *     "We're on a mission to bring robotics to life."
 * - Centered below the quote:
 *     Official glowing circular ANARC Logo badge.
 */

const DEFAULT_ITEMS = [
  {
    id: 1,
    // title: "Sand Rover V3 Prototype",
    // category: "PLANETARY SUSPENSION",
    img: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80",
    // tag: "ROCKER-BOGIE",
  },
  {
    id: 2,
    // title: "Autonomous Quadcopter",
    // category: "AERO & 6-DOF SLAM",
    img: "https://images.unsplash.com/photo-1527977966376-1c8408f9f108?auto=format&fit=crop&w=800&q=80",
    // tag: "ROS2 BRIDGE",
  },
  {
    id: 3,
    // title: "Avionics Solder Bench",
    // category: "LAB CRAFTSMANSHIP",
    img: "https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80",
    // tag: "SMD 0402",
  },
  {
    id: 4,
    // title: "Custom 4-Layer PCB",
    // category: "MOTOR CONTROLLERS",
    img: "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=800&q=80",
    // tag: "STM32 + CAN",
  },
  {
    id: 5,
    // title: "Kinetic Armor CNC Mill",
    // category: "STRUCTURAL HARDWARE",
    img: "https://images.unsplash.com/photo-1581092335397-9583fe92d232?auto=format&fit=crop&w=800&q=80",
    // tag: "6061-T6 ALUM",
  },
  {
    id: 6,
    // title: "3D LiDAR Odometry",
    // category: "PERCEPTION & AI",
    img: "https://images.unsplash.com/photo-1508739773434-c26b3d09e071?auto=format&fit=crop&w=800&q=80",
    // tag: "POINT CLOUD",
  },
  {
    id: 7,
    // title: "Midnight Solder Nights",
    // category: "CLUB CULTURE",
    img: "https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=800&q=80",
    // tag: "NIT AGARTALA",
  },
  {
    id: 8,
    // title: "National Arena Demo",
    // category: "MISSION COMPLETE",
    img: "https://images.unsplash.com/photo-1535378917042-10a22c95931a?auto=format&fit=crop&w=800&q=80",
    // tag: "CHAMPIONSHIP",
  },
  {
    id: 9,
    // title: "Sand Rover V3 Prototype",
    // category: "PLANETARY SUSPENSION",
    img: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80",
    // tag: "ROCKER-BOGIE",
  },
  {
    id: 10,
    // title: "Autonomous Quadcopter",
    // category: "AERO & 6-DOF SLAM",
    img: "https://images.unsplash.com/photo-1527977966376-1c8408f9f108?auto=format&fit=crop&w=800&q=80",
    // tag: "ROS2 BRIDGE",
  },
  {
    id: 11,
    // title: "Avionics Solder Bench",
    // category: "LAB CRAFTSMANSHIP",
    img: "https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80",
    // tag: "SMD 0402",
  },
  {
    id: 12,
    // title: "Custom 4-Layer PCB",
    // category: "MOTOR CONTROLLERS",
    img: "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=800&q=80",
    // tag: "STM32 + CAN",
  },
  {
    id: 13,
    // title: "Kinetic Armor CNC Mill",
    // category: "STRUCTURAL HARDWARE",
    img: "https://images.unsplash.com/photo-1581092335397-9583fe92d232?auto=format&fit=crop&w=800&q=80",
    // tag: "6061-T6 ALUM",
  },
  {
    id: 14,
    // title: "3D LiDAR Odometry",
    // category: "PERCEPTION & AI",
    img: "https://images.unsplash.com/photo-1508739773434-c26b3d09e071?auto=format&fit=crop&w=800&q=80",
    // tag: "POINT CLOUD",
  },
  {
    id: 15,
    // title: "Midnight Solder Nights",
    // category: "CLUB CULTURE",
    img: "https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=800&q=80",
    // tag: "NIT AGARTALA",
  },
  {
    id: 16,
    // title: "National Arena Demo",
    // category: "MISSION COMPLETE",
    img: "https://images.unsplash.com/photo-1535378917042-10a22c95931a?auto=format&fit=crop&w=800&q=80",
    // tag: "CHAMPIONSHIP",
  },
];

export default function HeroTwo({
  eyebrow = "Behind the robotics there are people. Real people.",
  quote = "We're on a mission to bring intelligent machines to life.",
  items = DEFAULT_ITEMS,
}) {
  const containerRef = useRef(null);
  const trackRef = useRef(null);

  // Floating rotation offset
  const [offset, setOffset] = useState(0);
  const offsetRef = useRef(0);
  const targetOffsetRef = useRef(0);
  const isDraggingRef = useRef(false);
  const startXRef = useRef(0);
  const lastXRef = useRef(0);
  const velocityRef = useRef(0);
  const [isHoveringCards, setIsHoveringCards] = useState(false);

  // Responsive dimensions for the sector curvature
  const [dimensions, setDimensions] = useState({
    radius: 1300,
    angleStep: 13,
    cardWidth: 260,
    cardHeight: 350,
  });

  // Calculate arc geometry based on viewport size
  useEffect(() => {
    const handleResize = () => {
      const w = window.innerWidth;
      if (w < 640) {
        setDimensions({
          radius: 760,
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

  // ── Wheel Event Isolation: ONLY active when cursor is on cards track ──
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const handleWheel = (e) => {
      // Prevent default page scroll ONLY when cursor is on cards
      e.preventDefault();
      e.stopPropagation();

      const delta = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      targetOffsetRef.current += delta * 0.003;
    };

    // { passive: false } allows preventDefault() so the main page does NOT scroll
    track.addEventListener("wheel", handleWheel, { passive: false });
    return () => track.removeEventListener("wheel", handleWheel);
  }, []);

  // ── Physics LERP animation loop ──
  useEffect(() => {
    let animId;

    const loop = () => {
      if (!isDraggingRef.current) {
        // Momentum decay after drag
        if (Math.abs(velocityRef.current) > 0.0008) {
          targetOffsetRef.current += velocityRef.current;
          velocityRef.current *= 0.92;
        }

        // Smooth interpolation towards target
        offsetRef.current += (targetOffsetRef.current - offsetRef.current) * 0.12;
      }

      setOffset(offsetRef.current);
      animId = requestAnimationFrame(loop);
    };

    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, []);

  // ── Pointer Drag / Swipe on Cards ──
  const handlePointerDown = (e) => {
    isDraggingRef.current = true;
    startXRef.current = e.clientX || (e.touches && e.touches[0].clientX) || 0;
    lastXRef.current = startXRef.current;
    velocityRef.current = 0;
  };

  const handlePointerMove = useCallback((e) => {
    if (!isDraggingRef.current) return;
    const currentX = e.clientX || (e.touches && e.touches[0].clientX) || 0;
    const deltaX = currentX - lastXRef.current;
    lastXRef.current = currentX;

    const offsetDelta = -deltaX / 190;
    velocityRef.current = offsetDelta;
    offsetRef.current += offsetDelta;
    targetOffsetRef.current = offsetRef.current;
  }, []);

  const handlePointerUp = () => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
  };

  // Click on a card to rotate it directly to the center
  const handleCardClick = (k) => {
    targetOffsetRef.current += k;
  };

  const N = items.length;

  return (
    <section
      ref={containerRef}
      className="relative w-full pt-2 pb-6 sm:pt-4 sm:pb-10 bg-transparent text-[#e9eef2] font-['Sora',ui-sans-serif,sans-serif] overflow-hidden select-none flex flex-col items-center justify-center"
    >
      {/* Subtle Background Cyber Grid */}
      <div
        className="absolute inset-0 opacity-[0.03] pointer-events-none"
        style={{
          backgroundImage: `linear-gradient(#C0C0C0 1px, transparent 1px), linear-gradient(90deg, #C0C0C0 1px, transparent 1px)`,
          backgroundSize: "32px 32px",
        }}
      />
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[650px] h-[320px] bg-gradient-to-b from-[#C0C0C0]/10 via-[#D4AF37]/5 to-transparent rounded-full blur-[100px] pointer-events-none" />

      {/* ─────────────────────────────────────────────────────────────
          1. THE SECTOR ARC OF CARDS
          - Wheel events inside this box ROTATE CARDS and stop page scroll
          - Cursor outside this box allows normal page scrolling
      ───────────────────────────────────────────────────────────── */}
      <div
        ref={trackRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={() => {
          handlePointerUp();
          setIsHoveringCards(false);
        }}
        onMouseEnter={() => setIsHoveringCards(true)}
        className="relative w-full h-[340px] sm:h-[390px] lg:h-[410px] flex items-start justify-center cursor-grab active:cursor-grabbing overflow-visible touch-none pt-1"
        style={{ touchAction: "none" }}
      >
        {items.map((item, idx) => {
          // Infinite circular wrapping: find relative distance k to offset in [-N/2, N/2]
          let k = (idx - offset) % N;
          if (k > N / 2) k -= N;
          if (k < -N / 2) k += N;

          const angleDeg = k * dimensions.angleStep;
          const angleRad = (angleDeg * Math.PI) / 180;

          // Circular Sector Arc Formula:
          // x = R * sin(theta), y = R * (1 - cos(theta)), rot = angleDeg
          const x = dimensions.radius * Math.sin(angleRad);
          const y = dimensions.radius * (1 - Math.cos(angleRad));

          // Only render cards visible within sector span (~±45 degrees)
          const isVisible = Math.abs(angleDeg) < 55;
          const isCenter = Math.abs(k) < 0.55;
          const distFromCenter = Math.min(1, Math.abs(k));

          if (!isVisible) return null;

          return (
            <div
              key={item.id}
              onClick={() => handleCardClick(k)}
              className={`hero-two-card absolute will-change-transform transition-shadow duration-300 rounded-[20px] sm:rounded-[24px] overflow-hidden border cursor-pointer ${isCenter
                  ? "border-[rgba(192,192,192,0.7)] shadow-[0_20px_50px_rgba(0,0,0,0.85),0_0_30px_rgba(192,192,192,0.3)] z-30 scale-[1.02]"
                  : "border-white/15 shadow-[0_12px_35px_rgba(0,0,0,0.65)] hover:border-white/40 z-10 hover:scale-[1.01]"
                }`}
              style={{
                width: `${dimensions.cardWidth}px`,
                height: `${dimensions.cardHeight}px`,
                transform: `translate3d(${x}px, ${y}px, 0) rotate(${angleDeg}deg)`,
                transformOrigin: "center top",
                opacity: Math.max(0.18, 1 - Math.pow(distFromCenter, 1.8) * 0.82),
                filter: isCenter
                  ? "brightness(1.05) contrast(1.02)"
                  : `brightness(${0.85 - distFromCenter * 0.15}) contrast(0.95)`,
              }}
            >
              {/* Photo Background */}
              <div className="relative w-full h-full bg-[#080808]">
                <img
                  src={item.img}
                  alt={item.title}
                  className="w-full h-full object-cover transition-transform duration-500 hover:scale-105 pointer-events-none"
                  loading="lazy"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />

                {/* Dark Vignette Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent pointer-events-none" />

                {/* Top-Right Badge Tag */}
                <div className="absolute top-3 right-3 px-2 py-0.5 rounded-full bg-black/60 backdrop-blur-md border border-white/20 text-[9px] font-mono text-[#C0C0C0] font-semibold tracking-wider uppercase pointer-events-none">
                  {item.tag}
                </div>

                {/* Card Bottom Details */}
                <div className="absolute bottom-0 left-0 right-0 p-3.5 sm:p-4 text-left pointer-events-none">
                  <span className="block font-mono text-[9px] text-[#C0C0C0] font-bold tracking-widest uppercase mb-1">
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
          2. QUOTE & ANARC LOGO (Centered below the arc)
          - Mouse placed here scrolls the MAIN WEB PAGE normally!
      ───────────────────────────────────────────────────────────── */}
      <div className="relative z-40 text-center max-w-4xl mx-auto px-4 mt-2 sm:mt-3 flex flex-col items-center">

        {/* Interactive Scroll Mode Status Pill */}
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.04] border border-white/10 text-[10px] font-mono text-[#C0C0C0] mb-2 backdrop-blur-sm">
          <span
            className={`w-1.5 h-1.5 rounded-full ${isHoveringCards ? "bg-[#C0C0C0] animate-ping" : "bg-[#C0C0C0]"
              }`}
          />
          <span>
            {isHoveringCards
              ? "ive on cards · Scroll wheel spins builds"
              : "Scroll on cards to orbit · Scroll outside to browse page"}
          </span>
        </div>

        {/* Eyebrow: "Behind the Rail Park there are people. Real people." */}
        <p className="font-mono text-xs sm:text-sm text-[#C0C0C0] tracking-wider font-medium mb-1.5">
          {eyebrow}
        </p>

        {/* Main Headline Quote: "We're on a mission to bring the Rail Park to life." */}
        <h2 className="text-2xl sm:text-4xl md:text-[44px] font-extrabold tracking-tight text-white leading-[1.2] max-w-3xl mx-auto drop-shadow-lg">
          We’re on a mission to{" "}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#C0C0C0] via-[#A8A8A8] to-[#E6C665]">
            bring robotics to life.
          </span>
        </h2>

        {/* ─────────────────────────────────────────────────────────────
            3. ANARC LOGO AT THE CENTER BELOW THE QUOTE
        ───────────────────────────────────────────────────────────── */}
        <div className="mt-3 sm:mt-4 flex flex-col items-center group cursor-pointer">
          <div className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-black/75 border-2 border-[rgba(192,192,192,0.5)] p-2.5 shadow-[0_0_30px_rgba(192,192,192,0.35),inset_0_0_15px_rgba(192,192,192,0.2)] backdrop-blur-xl flex items-center justify-center transition-all duration-300 group-hover:scale-110 group-hover:border-[#C0C0C0] group-hover:shadow-[0_0_45px_rgba(192,192,192,0.6)]">
            <img
              src={AnarcLogo}
              alt="ANARC Logo"
              className="w-full h-full object-contain filter drop-shadow-[0_0_8px_rgba(192,192,192,0.6)]"
            />
          </div>

          {/* Brand Tag Below Logo */}
          <span className="font-mono text-[9px] sm:text-[10px] text-[#C0C0C0] tracking-[0.25em] uppercase font-bold mt-2">
            ANARC · NIT AGARTALA
          </span>
          <span className="font-mono text-[8px] text-[#55636d] tracking-widest uppercase">
            EST. 2017 · ROBOTICS CLUB
          </span>
        </div>

      </div>
    </section>
  );
}
