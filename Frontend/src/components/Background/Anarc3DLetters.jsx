import React, { useEffect, useState } from "react";

/**
 * Anarc3DLetters
 * Renders the iconic 3D holographic CAD / blueprint wireframe "A N A R C" letters
 * arranged in an isometric perspective arch sweeping behind the 3D robot.
 * Includes technical CAD drafting ticks, inner structural trusses, translucent
 * holographic glass fills, glowing cyan vertex nodes, and optical lens flare sparkles.
 */
export default function Anarc3DLetters() {
  const [mouseOffset, setMouseOffset] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e) => {
      const { innerWidth, innerHeight } = window;
      const nx = (e.clientX / innerWidth - 0.5) * 2; // -1 to 1
      const ny = (e.clientY / innerHeight - 0.5) * 2; // -1 to 1
      setMouseOffset({ x: nx * 14, y: ny * 10 });
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  return (
    <div
      className="absolute top-[22%] sm:top-[46%] left-1/2 pointer-events-none select-none flex items-center justify-center z-0"
      style={{
        transform: `translate3d(calc(-50% + ${mouseOffset.x * -0.5}px), calc(-50% + ${mouseOffset.y * -0.5}px), 0)`,
        transition: "transform 0.25s cubic-bezier(0.2, 0.8, 0.2, 1)",
      }}
    >
      {/* Soft Ambient Radial Glow Behind Letters */}
      <div
        className="absolute w-[440px] sm:w-[680px] md:w-[920px] h-[280px] sm:h-[400px] md:h-[500px] rounded-full opacity-40 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(94, 234, 240, 0.32) 0%, rgba(14, 165, 233, 0.14) 42%, transparent 72%)",
          filter: "blur(60px)",
        }}
      />

      <svg
        viewBox="0 0 1440 520"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-[430px] sm:w-[680px] md:w-[980px] lg:w-[1260px] max-w-none h-auto object-contain overflow-visible pointer-events-none"
      >
        <defs>
          {/* Cyan Neon Glow Filter */}
          <filter id="neonCyanGlow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="3.5" result="blur1" />
            <feGaussianBlur in="SourceGraphic" stdDeviation="10" result="blur2" />
            <feMerge>
              <feMergeNode in="blur2" />
              <feMergeNode in="blur1" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          {/* Intense Spark Flare Filter */}
          <filter id="sparkFlareGlow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="2" result="blur1" />
            <feGaussianBlur in="SourceGraphic" stdDeviation="8" result="blur2" />
            <feMerge>
              <feMergeNode in="blur2" />
              <feMergeNode in="blur1" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          {/* Gradients */}
          <linearGradient id="cyanStroke" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#5eeaf0" stopOpacity="0.95" />
            <stop offset="50%" stopColor="#38bdf8" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#0284c7" stopOpacity="0.75" />
          </linearGradient>

          <linearGradient id="cyanStrokeBright" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#cffafe" stopOpacity="1" />
            <stop offset="100%" stopColor="#5eeaf0" stopOpacity="0.85" />
          </linearGradient>

          <linearGradient id="depthFill" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#061c2b" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#020e18" stopOpacity="0.85" />
          </linearGradient>

          <linearGradient id="glassFaceFill" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#5eeaf0" stopOpacity="0.12" />
            <stop offset="50%" stopColor="#0ea5e9" stopOpacity="0.04" />
            <stop offset="100%" stopColor="#0284c7" stopOpacity="0.08" />
          </linearGradient>

          <linearGradient id="glassFaceFillBright" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#a5f3fc" stopOpacity="0.18" />
            <stop offset="60%" stopColor="#38bdf8" stopOpacity="0.06" />
            <stop offset="100%" stopColor="#0284c7" stopOpacity="0.1" />
          </linearGradient>
        </defs>

        {/* =========================================================================
            BACKGROUND CONSTELLATION WEB NODES (SUBTLE CONNECTED MESH)
        ========================================================================= */}
        <g stroke="rgba(94, 234, 240, 0.16)" strokeWidth="0.9">
          {/* Main horizontal constellation highways */}
          <line x1="80" y1="180" x2="220" y2="130" />
          <line x1="220" y1="130" x2="380" y2="80" />
          <line x1="380" y1="80" x2="560" y2="130" />
          <line x1="560" y1="130" x2="720" y2="50" />
          <line x1="720" y1="50" x2="890" y2="130" />
          <line x1="890" y1="130" x2="1080" y2="80" />
          <line x1="1080" y1="80" x2="1260" y2="130" />
          <line x1="1260" y1="130" x2="1380" y2="220" />

          {/* Lower cross ties */}
          <line x1="140" y1="320" x2="340" y2="360" />
          <line x1="340" y1="360" x2="510" y2="400" />
          <line x1="510" y1="400" x2="720" y2="430" />
          <line x1="720" y1="430" x2="930" y2="400" />
          <line x1="930" y1="400" x2="1140" y2="360" />
          <line x1="1140" y1="360" x2="1320" y2="420" />

          {/* Diagonal lattice struts */}
          <line x1="220" y1="130" x2="340" y2="360" strokeDasharray="3 4" opacity="0.6" />
          <line x1="380" y1="80" x2="510" y2="400" strokeDasharray="3 4" opacity="0.6" />
          <line x1="890" y1="130" x2="930" y2="400" strokeDasharray="3 4" opacity="0.6" />
          <line x1="1080" y1="80" x2="1140" y2="360" strokeDasharray="3 4" opacity="0.6" />

          {/* Node points (Stars) */}
          <circle cx="220" cy="130" r="2" fill="#5eeaf0" opacity="0.7" />
          <circle cx="380" cy="80" r="2.5" fill="#ffffff" filter="url(#neonCyanGlow)" />
          <circle cx="560" cy="130" r="2" fill="#5eeaf0" opacity="0.6" />
          <circle cx="720" cy="50" r="3" fill="#ffffff" filter="url(#neonCyanGlow)" />
          <circle cx="890" cy="130" r="2" fill="#5eeaf0" opacity="0.6" />
          <circle cx="1080" cy="80" r="2.5" fill="#ffffff" filter="url(#neonCyanGlow)" />
          <circle cx="1260" cy="130" r="2" fill="#5eeaf0" opacity="0.7" />
          <circle cx="340" cy="360" r="2" fill="#5eeaf0" opacity="0.5" />
          <circle cx="720" cy="430" r="2.5" fill="#38bdf8" opacity="0.8" />
          <circle cx="1140" cy="360" r="2" fill="#5eeaf0" opacity="0.5" />
        </g>

        {/* =========================================================================
            LETTER 1: 'A' (FAR LEFT - SYMMETRICAL BALANCED ARCH)
        ========================================================================= */}
        <g transform="translate(160, 180) rotate(-5)">
          {/* 3D Extruded Depth Blocks (Backfaces) */}
          <g fill="url(#depthFill)" stroke="rgba(94, 234, 240, 0.45)" strokeWidth="1">
            {/* Top bevel extrusion */}
            <polygon points="75,0 95,0 125,-22 105,-22" />
            {/* Right leg outer extrusion */}
            <polygon points="95,0 165,220 195,198 125,-22" />
            {/* Left leg outer top edge */}
            <polygon points="75,0 0,220 30,198 105,-22" opacity="0.3" />
            {/* Crossbar depth */}
            <polygon points="52,145 112,145 137,125 77,125" fill="#04121d" />
            {/* Inner triangle depth */}
            <polygon points="85,60 108,125 130,105 107,40" fill="#030e17" />
          </g>

          {/* Wireframe Extrusion Rib Lines */}
          <g stroke="rgba(94, 234, 240, 0.35)" strokeWidth="0.8">
            <line x1="112" y1="55" x2="142" y2="33" />
            <line x1="130" y1="110" x2="160" y2="88" />
            <line x1="148" y1="165" x2="178" y2="143" />
            <line x1="165" y1="220" x2="195" y2="198" />
          </g>

          {/* Front Face Glass Polygon */}
          <polygon
            points="75,0 95,0 165,220 128,220 112,165 52,165 37,220 0,220"
            fill="url(#glassFaceFillBright)"
            stroke="url(#cyanStroke)"
            strokeWidth="1.8"
            filter="url(#neonCyanGlow)"
          />

          {/* Inner Triangle Cutout */}
          <polygon
            points="85,60 108,125 62,125"
            fill="#030712"
            stroke="url(#cyanStroke)"
            strokeWidth="1.8"
            filter="url(#neonCyanGlow)"
          />

          {/* CAD Technical Detailing: Ruler Tick Marks on Outer Left Leg */}
          <g stroke="#5eeaf0" strokeWidth="1" opacity="0.85">
            <line x1="0" y1="220" x2="-8" y2="217" />
            <line x1="10" y1="190" x2="4" y2="188" />
            <line x1="20" y1="160" x2="12" y2="158" />
            <line x1="30" y1="130" x2="24" y2="128" />
            <line x1="40" y1="100" x2="32" y2="98" />
            <line x1="50" y1="70" x2="44" y2="68" />
            <line x1="60" y1="40" x2="52" y2="38" />
            <line x1="75" y1="0" x2="68" y2="-2" />
          </g>

          {/* Blueprint Inner Grid Hatching on Crossbar */}
          <g stroke="rgba(94, 234, 240, 0.4)" strokeWidth="0.8" strokeDasharray="2 3">
            <line x1="52" y1="145" x2="112" y2="145" />
            <line x1="56" y1="155" x2="108" y2="155" />
            <line x1="70" y1="125" x2="70" y2="165" />
            <line x1="95" y1="125" x2="95" y2="165" />
          </g>

          {/* Vertex Corner Nodes (Glowing Dots) */}
          <circle cx="75" cy="0" r="2.5" fill="#ffffff" filter="url(#neonCyanGlow)" />
          <circle cx="95" cy="0" r="2.5" fill="#ffffff" filter="url(#neonCyanGlow)" />
          <circle cx="0" cy="220" r="2.5" fill="#ffffff" filter="url(#neonCyanGlow)" />
          <circle cx="165" cy="220" r="2.5" fill="#ffffff" filter="url(#neonCyanGlow)" />
          <circle cx="85" cy="60" r="2" fill="#5eeaf0" />
        </g>

        {/* =========================================================================
            LETTER 2: 'N' (MID-LEFT - BALANCED BLUEPRINT)
        ========================================================================= */}
        <g transform="translate(390, 145) rotate(-2.5)">
          {/* 3D Extrusion Depth Faces */}
          <g fill="url(#depthFill)" stroke="rgba(94, 234, 240, 0.4)" strokeWidth="1">
            {/* Top bevels */}
            <polygon points="0,0 38,0 66,-20 28,-20" />
            <polygon points="122,0 160,0 188,-20 150,-20" />
            {/* Right Pillar Outer Depth */}
            <polygon points="160,0 160,225 188,205 188,-20" />
            {/* Diagonal Slash Depth */}
            <polygon points="38,0 160,225 188,205 66,-20" opacity="0.35" />
          </g>

          {/* Wireframe Rib Lines on Right Pillar */}
          <g stroke="rgba(94, 234, 240, 0.3)" strokeWidth="0.8">
            <line x1="160" y1="55" x2="188" y2="35" />
            <line x1="160" y1="110" x2="188" y2="90" />
            <line x1="160" y1="165" x2="188" y2="145" />
          </g>

          {/* Front Face Glass Polygon */}
          <polygon
            points="0,0 38,0 122,160 122,0 160,0 160,225 122,225 38,65 38,225 0,225"
            fill="url(#glassFaceFill)"
            stroke="url(#cyanStroke)"
            strokeWidth="1.8"
            filter="url(#neonCyanGlow)"
          />

          {/* CAD Blueprint Vertical Truss / Heat-Sink Lines inside Left Pillar */}
          <g stroke="rgba(94, 234, 240, 0.35)" strokeWidth="0.8">
            <line x1="10" y1="0" x2="10" y2="225" />
            <line x1="19" y1="0" x2="19" y2="225" />
            <line x1="28" y1="0" x2="28" y2="225" />
          </g>

          {/* CAD Blueprint Vertical Truss Lines inside Right Pillar */}
          <g stroke="rgba(94, 234, 240, 0.35)" strokeWidth="0.8">
            <line x1="132" y1="0" x2="132" y2="225" />
            <line x1="141" y1="0" x2="141" y2="225" />
            <line x1="150" y1="0" x2="150" y2="225" />
          </g>

          {/* Diagonal Strut Lattice */}
          <g stroke="rgba(94, 234, 240, 0.3)" strokeWidth="0.8" strokeDasharray="3 3">
            <line x1="38" y1="30" x2="122" y2="190" />
            <line x1="38" y1="50" x2="122" y2="210" />
          </g>

          {/* Golden / Amber Lens Flare Spark */}
          <g transform="translate(18, -8)" filter="url(#sparkFlareGlow)">
            {/* 4-point Diamond Core */}
            <path
              d="M 0 -14 Q 0 0 14 0 Q 0 0 0 14 Q 0 0 -14 0 Q 0 0 0 -14 Z"
              fill="#fbbf24"
            />
            {/* Center Intense White Spot */}
            <circle cx="0" cy="0" r="3" fill="#ffffff" />
            {/* Horizontal & Vertical Optical Streaks */}
            <line x1="-32" y1="0" x2="32" y2="0" stroke="#f59e0b" strokeWidth="1.2" opacity="0.8" />
            <line x1="0" y1="-32" x2="0" y2="32" stroke="#f59e0b" strokeWidth="1.2" opacity="0.8" />
          </g>

          {/* Vertex Corner Nodes */}
          <circle cx="0" cy="0" r="2.5" fill="#ffffff" filter="url(#neonCyanGlow)" />
          <circle cx="160" cy="0" r="2.5" fill="#ffffff" filter="url(#neonCyanGlow)" />
          <circle cx="160" cy="225" r="2.5" fill="#ffffff" filter="url(#neonCyanGlow)" />
          <circle cx="0" cy="225" r="2.5" fill="#ffffff" filter="url(#neonCyanGlow)" />
        </g>

        {/* =========================================================================
            LETTER 3: 'A' (CENTER - RISING PROUDLY DIRECTLY BEHIND HEAD)
        ========================================================================= */}
        <g transform="translate(625, 90)">
          {/* 3D Extrusion Depth Blocks */}
          <g fill="url(#depthFill)" stroke="rgba(94, 234, 240, 0.45)" strokeWidth="1">
            {/* Peak extrusion */}
            <polygon points="85,0 105,0 125,-22 105,-22" />
            {/* Right leg depth */}
            <polygon points="105,0 185,245 205,223 125,-22" />
            {/* Left leg depth */}
            <polygon points="85,0 0,245 20,223 105,-22" opacity="0.3" />
            {/* Crossbar depth */}
            <polygon points="56,165 128,165 148,143 76,143" fill="#04121d" />
          </g>

          {/* Wireframe Rib Lines on Right Leg */}
          <g stroke="rgba(94, 234, 240, 0.35)" strokeWidth="0.8">
            <line x1="125" y1="60" x2="145" y2="38" />
            <line x1="145" y1="120" x2="165" y2="98" />
            <line x1="165" y1="180" x2="185" y2="158" />
            <line x1="185" y1="245" x2="205" y2="223" />
          </g>

          {/* Front Face Glass Polygon */}
          <polygon
            points="85,0 105,0 185,245 145,245 128,185 56,185 40,245 0,245"
            fill="url(#glassFaceFillBright)"
            stroke="url(#cyanStrokeBright)"
            strokeWidth="2"
            filter="url(#neonCyanGlow)"
          />

          {/* Inner Triangle Cutout */}
          <polygon
            points="95,68 122,145 68,145"
            fill="#030712"
            stroke="url(#cyanStroke)"
            strokeWidth="1.8"
            filter="url(#neonCyanGlow)"
          />

          {/* Blueprint Inner Grid Trusses Inside Center 'A' */}
          <g stroke="rgba(94, 234, 240, 0.4)" strokeWidth="0.8">
            <line x1="95" y1="0" x2="95" y2="68" strokeDasharray="3 3" />
            <line x1="56" y1="165" x2="128" y2="165" />
            <line x1="60" y1="175" x2="124" y2="175" />
            <line x1="78" y1="145" x2="78" y2="185" />
            <line x1="106" y1="145" x2="106" y2="185" />
          </g>

          {/* Cyan Flare Spark on Center Apex */}
          <g transform="translate(95, 0)" filter="url(#sparkFlareGlow)">
            <path
              d="M 0 -16 Q 0 0 16 0 Q 0 0 0 16 Q 0 0 -16 0 Q 0 0 0 -16 Z"
              fill="#5eeaf0"
            />
            <circle cx="0" cy="0" r="3.5" fill="#ffffff" />
            <line x1="-38" y1="0" x2="38" y2="0" stroke="#5eeaf0" strokeWidth="1.2" opacity="0.85" />
            <line x1="0" y1="-38" x2="0" y2="38" stroke="#5eeaf0" strokeWidth="1.2" opacity="0.85" />
          </g>

          {/* Vertex Nodes */}
          <circle cx="85" cy="0" r="2.5" fill="#ffffff" filter="url(#neonCyanGlow)" />
          <circle cx="105" cy="0" r="2.5" fill="#ffffff" filter="url(#neonCyanGlow)" />
          <circle cx="0" cy="245" r="2.5" fill="#ffffff" filter="url(#neonCyanGlow)" />
          <circle cx="185" cy="245" r="2.5" fill="#ffffff" filter="url(#neonCyanGlow)" />
        </g>

        {/* =========================================================================
            LETTER 4: 'R' (MID-RIGHT - BALANCED BLUEPRINT BEHIND SHOULDER)
        ========================================================================= */}
        <g transform="translate(872, 145) rotate(2.5)">
          {/* 3D Extrusion Depth Faces */}
          <g fill="url(#depthFill)" stroke="rgba(94, 234, 240, 0.4)" strokeWidth="1">
            {/* Top stem bevel */}
            <polygon points="0,0 38,0 66,-20 28,-20" />
            {/* Top Loop Outer Arc Extrusion */}
            <path d="M 105,0 C 145,0 175,25 175,60 C 175,95 145,120 105,120 L 133,100 C 163,100 193,75 193,40 C 193,5 163,-20 133,-20 Z" />
            {/* Diagonal Leg Outer Depth */}
            <polygon points="105,120 170,225 198,205 133,100" />
          </g>

          {/* Wireframe Rib Lines on Diagonal Leg */}
          <g stroke="rgba(94, 234, 240, 0.35)" strokeWidth="0.8">
            <line x1="125" y1="150" x2="153" y2="130" />
            <line x1="145" y1="185" x2="173" y2="165" />
            <line x1="170" y1="225" x2="198" y2="205" />
          </g>

          {/* Front Face Glass Outer Silhouette */}
          <path
            d="M 0,0 L 105,0 C 145,0 175,25 175,60 C 175,95 145,120 105,120 L 90,120 L 170,225 L 128,225 L 58,120 L 38,120 L 38,225 L 0,225 Z"
            fill="url(#glassFaceFill)"
            stroke="url(#cyanStroke)"
            strokeWidth="1.8"
            filter="url(#neonCyanGlow)"
          />

          {/* Inner Semi-Circle Loop Cutout */}
          <path
            d="M 38,35 L 100,35 C 118,35 135,45 135,60 C 135,75 118,85 100,85 L 38,85 Z"
            fill="#030712"
            stroke="url(#cyanStroke)"
            strokeWidth="1.8"
            filter="url(#neonCyanGlow)"
          />

          {/* Blueprint Radial Wireframe Ribs in Loop */}
          <g stroke="rgba(94, 234, 240, 0.35)" strokeWidth="0.8">
            <line x1="100" y1="35" x2="105" y2="0" />
            <line x1="125" y1="42" x2="155" y2="20" />
            <line x1="135" y1="60" x2="175" y2="60" />
            <line x1="125" y1="78" x2="155" y2="100" />
            <line x1="100" y1="85" x2="105" y2="120" />
          </g>

          {/* CAD Vertical Hatching inside Left Stem */}
          <g stroke="rgba(94, 234, 240, 0.35)" strokeWidth="0.8">
            <line x1="10" y1="0" x2="10" y2="225" />
            <line x1="19" y1="0" x2="19" y2="225" />
            <line x1="28" y1="0" x2="28" y2="225" />
          </g>

          {/* Cyan Spark on R Shoulder Curve */}
          <g transform="translate(175, 60)" filter="url(#sparkFlareGlow)">
            <path
              d="M 0 -12 Q 0 0 12 0 Q 0 0 0 12 Q 0 0 -12 0 Q 0 0 0 -12 Z"
              fill="#5eeaf0"
            />
            <circle cx="0" cy="0" r="2.8" fill="#ffffff" />
            <line x1="-28" y1="0" x2="28" y2="0" stroke="#5eeaf0" strokeWidth="1" opacity="0.8" />
          </g>

          {/* Vertex Corner Nodes */}
          <circle cx="0" cy="0" r="2.5" fill="#ffffff" filter="url(#neonCyanGlow)" />
          <circle cx="105" cy="0" r="2.5" fill="#ffffff" filter="url(#neonCyanGlow)" />
          <circle cx="0" cy="225" r="2.5" fill="#ffffff" filter="url(#neonCyanGlow)" />
          <circle cx="170" cy="225" r="2.5" fill="#ffffff" filter="url(#neonCyanGlow)" />
        </g>

        {/* =========================================================================
            LETTER 5: 'C' (FAR RIGHT - SYMMETRICAL BALANCED ARCH)
        ========================================================================= */}
        <g transform="translate(1104, 180) rotate(5)">
          {/* 3D Extrusion Depth Faces */}
          <g fill="url(#depthFill)" stroke="rgba(94, 234, 240, 0.4)" strokeWidth="1">
            {/* Top Hook Depth */}
            <polygon points="160,0 160,40 188,20 188,-20" />
            {/* Outer Arc Extrusion */}
            <path d="M 160,0 C 70,-10 0,60 0,115 C 0,170 70,230 160,225 L 188,205 C 98,210 28,150 28,95 C 28,40 98,-30 188,-20 Z" />
            {/* Bottom Hook Depth */}
            <polygon points="160,185 160,225 188,205 188,165" />
          </g>

          {/* Wireframe Rib Lines on Outer Curve */}
          <g stroke="rgba(94, 234, 240, 0.35)" strokeWidth="0.8">
            <line x1="85" y1="10" x2="113" y2="-10" />
            <line x1="30" y1="50" x2="58" y2="30" />
            <line x1="0" y1="115" x2="28" y2="95" />
            <line x1="30" y1="175" x2="58" y2="155" />
            <line x1="85" y1="215" x2="113" y2="195" />
          </g>

          {/* Front Face Glass Outer Silhouette */}
          <path
            d="M 160,0 C 70,-10 0,60 0,115 C 0,170 70,230 160,225 L 160,182 C 90,185 40,150 40,115 C 40,80 90,40 160,42 Z"
            fill="url(#glassFaceFillBright)"
            stroke="url(#cyanStroke)"
            strokeWidth="1.8"
            filter="url(#neonCyanGlow)"
          />

          {/* Blueprint Concentric Internal Track Line */}
          <path
            d="M 160,21 C 80,10 20,65 20,115 C 20,165 80,210 160,204"
            fill="none"
            stroke="rgba(94, 234, 240, 0.45)"
            strokeWidth="1"
            strokeDasharray="4 4"
          />

          {/* Radial Segment Dividing Lines */}
          <g stroke="rgba(94, 234, 240, 0.35)" strokeWidth="0.8">
            <line x1="120" y1="15" x2="120" y2="35" />
            <line x1="80" y1="25" x2="70" y2="55" />
            <line x1="40" y1="65" x2="65" y2="85" />
            <line x1="0" y1="115" x2="40" y2="115" />
            <line x1="40" y1="165" x2="65" y2="145" />
            <line x1="80" y1="200" x2="70" y2="175" />
            <line x1="120" y1="215" x2="120" y2="195" />
          </g>

          {/* CAD Ruler Ticks along Top and Bottom Tips */}
          <g stroke="#5eeaf0" strokeWidth="1" opacity="0.8">
            <line x1="160" y1="0" x2="168" y2="-4" />
            <line x1="160" y1="10" x2="166" y2="8" />
            <line x1="160" y1="20" x2="166" y2="18" />
            <line x1="160" y1="30" x2="166" y2="28" />
            <line x1="160" y1="40" x2="168" y2="44" />
          </g>

          {/* Vertex Nodes */}
          <circle cx="160" cy="0" r="2.5" fill="#ffffff" filter="url(#neonCyanGlow)" />
          <circle cx="160" cy="42" r="2" fill="#5eeaf0" />
          <circle cx="0" cy="115" r="2.5" fill="#ffffff" filter="url(#neonCyanGlow)" />
          <circle cx="160" cy="182" r="2" fill="#5eeaf0" />
          <circle cx="160" cy="225" r="2.5" fill="#ffffff" filter="url(#neonCyanGlow)" />
        </g>
      </svg>
    </div>
  );
}
