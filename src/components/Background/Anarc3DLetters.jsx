import React, { useEffect, useState } from "react";

/**
 * Anarc3DLetters
 * Renders the iconic 3D CAD blueprint wireframe "A N A R C" letters
 * arranged in an isometric perspective arch sweeping behind the 3D robot.
 * Styled in an authentic warm antique gold / amber bronze wireframe aesthetic
 * with multi-angle scratched metal hatchings, hairline triangulation facets,
 * hollow interiors, and subtle, controlled star glints (no overpowering blur).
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
      {/* Soft, Dim Ambient Warm Gold Radial Glow Behind Letters (Not overbright) */}
      <div
        className="absolute w-[440px] sm:w-[680px] md:w-[920px] h-[260px] sm:h-[360px] md:h-[440px] rounded-full opacity-25 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(200, 150, 75, 0.14) 0%, rgba(140, 95, 35, 0.04) 50%, transparent 75%)",
          filter: "blur(45px)",
        }}
      />

      <svg
        viewBox="0 0 1440 520"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-[430px] sm:w-[680px] md:w-[980px] lg:w-[1260px] max-w-none h-auto object-contain overflow-visible pointer-events-none"
      >
        <defs>
          {/* Subtle Tight Gold Glow Filter - Very tight blur, no washed-out overglow */}
          <filter id="goldSubtleGlow" x="-15%" y="-15%" width="130%" height="130%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="0.8" result="blur1" />
            <feMerge>
              <feMergeNode in="blur1" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          {/* Diamond Sparkle Flare Filter */}
          <filter id="starFlareGlow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="1.0" result="blur1" />
            <feGaussianBlur in="SourceGraphic" stdDeviation="2.8" result="blur2" />
            <feMerge>
              <feMergeNode in="blur2" />
              <feMergeNode in="blur1" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          {/* Primary Warm Antique Gold Contour Stroke */}
          <linearGradient id="goldWireLine" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#f5d496" stopOpacity="0.95" />
            <stop offset="35%" stopColor="#d8a75e" stopOpacity="0.90" />
            <stop offset="70%" stopColor="#b8863f" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#8f6327" stopOpacity="0.75" />
          </linearGradient>

          {/* Bright Warm Gold Apex Highlights */}
          <linearGradient id="goldApexHighlight" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#fff8df" stopOpacity="1" />
            <stop offset="45%" stopColor="#ebd08d" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#c8964e" stopOpacity="0.85" />
          </linearGradient>

          {/* Fine Hairline Scratches / Metal Etch Gradient */}
          <linearGradient id="scratchGold" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#d4a359" stopOpacity="0.70" />
            <stop offset="50%" stopColor="#ebd08d" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#a37330" stopOpacity="0.65" />
          </linearGradient>

          {/* Transparent Dark Backfill to keep letter interior hollow and dark */}
          <linearGradient id="hollowDarkFill" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#080705" stopOpacity="0.60" />
            <stop offset="100%" stopColor="#020202" stopOpacity="0.80" />
          </linearGradient>
        </defs>

        {/* =========================================================================
            BACKGROUND CONSTELLATION WEB NODES (WARM GOLD CONNECTING MESH)
        ========================================================================= */}
        <g stroke="rgba(216, 167, 94, 0.25)" strokeWidth="0.75">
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
          <line x1="220" y1="130" x2="340" y2="360" strokeDasharray="3 4" opacity="0.35" />
          <line x1="380" y1="80" x2="510" y2="400" strokeDasharray="3 4" opacity="0.35" />
          <line x1="890" y1="130" x2="930" y2="400" strokeDasharray="3 4" opacity="0.35" />
          <line x1="1080" y1="80" x2="1140" y2="360" strokeDasharray="3 4" opacity="0.35" />

          {/* Node points (Stars) */}
          <circle cx="220" cy="130" r="1.8" fill="#d8a75e" opacity="0.75" />
          <circle cx="380" cy="80" r="2.2" fill="#fff4d0" filter="url(#goldSubtleGlow)" />
          <circle cx="560" cy="130" r="1.8" fill="#d8a75e" opacity="0.7" />
          <circle cx="720" cy="50" r="2.6" fill="#fff4d0" filter="url(#goldSubtleGlow)" />
          <circle cx="890" cy="130" r="1.8" fill="#d8a75e" opacity="0.7" />
          <circle cx="1080" cy="80" r="2.2" fill="#fff4d0" filter="url(#goldSubtleGlow)" />
          <circle cx="1260" cy="130" r="1.8" fill="#d8a75e" opacity="0.75" />
          <circle cx="340" cy="360" r="1.6" fill="#b8863f" opacity="0.5" />
          <circle cx="720" cy="430" r="2.0" fill="#d8a75e" opacity="0.75" />
          <circle cx="1140" cy="360" r="1.6" fill="#b8863f" opacity="0.5" />
        </g>

        {/* =========================================================================
            LETTER 1: 'A' (FAR LEFT - ISOMETRIC WITH MULTI-ANGLE METAL SCRATCHES)
        ========================================================================= */}
        <g transform="translate(160, 180) rotate(-5)">
          {/* 3D Extruded Depth Blocks (Backfaces) */}
          <g fill="url(#hollowDarkFill)" stroke="rgba(195, 148, 80, 0.40)" strokeWidth="0.85">
            <polygon points="75,0 95,0 125,-22 105,-22" />
            <polygon points="95,0 165,220 195,198 125,-22" />
            <polygon points="75,0 0,220 30,198 105,-22" opacity="0.25" />
            <polygon points="52,145 112,145 137,125 77,125" fill="#050505" />
            <polygon points="85,60 108,125 130,105 107,40" fill="#050505" />
          </g>

          {/* Wireframe Extrusion Rib Lines */}
          <g stroke="rgba(195, 148, 80, 0.45)" strokeWidth="0.7">
            <line x1="112" y1="55" x2="142" y2="33" />
            <line x1="130" y1="110" x2="160" y2="88" />
            <line x1="148" y1="165" x2="178" y2="143" />
            <line x1="165" y1="220" x2="195" y2="198" />
          </g>

          {/* MULTI-ANGLE SCRATCHES: LEFT LEG (Authentic sketched/etched hairline scratches) */}
          <g stroke="url(#scratchGold)" strokeWidth="0.65">
            {/* Diagonal downward scratches */}
            <line x1="12" y1="210" x2="38" y2="145" strokeDasharray="18 4 6 3" />
            <line x1="22" y1="185" x2="52" y2="110" strokeDasharray="14 3 8 4" />
            <line x1="34" y1="150" x2="68" y2="65" strokeDasharray="22 5 10 3" />
            <line x1="45" y1="115" x2="78" y2="28" strokeDasharray="16 4" />

            {/* Cross-hatch counter scratches */}
            <line x1="48" y1="195" x2="16" y2="160" strokeDasharray="12 4" opacity="0.55" />
            <line x1="58" y1="150" x2="28" y2="118" strokeDasharray="15 3" opacity="0.60" />
            <line x1="70" y1="105" x2="42" y2="72" strokeDasharray="10 3" opacity="0.50" />
            <line x1="78" y1="60" x2="56" y2="32" strokeDasharray="8 3" opacity="0.45" />

            {/* Hairline vertical stress cuts */}
            <line x1="24" y1="218" x2="28" y2="155" opacity="0.4" />
            <line x1="42" y1="170" x2="48" y2="105" opacity="0.45" />
            <line x1="62" y1="120" x2="68" y2="50" opacity="0.4" />
          </g>

          {/* MULTI-ANGLE SCRATCHES: RIGHT LEG */}
          <g stroke="url(#scratchGold)" strokeWidth="0.65">
            {/* Diagonal downward scratches */}
            <line x1="158" y1="210" x2="128" y2="145" strokeDasharray="16 4 8 3" />
            <line x1="145" y1="185" x2="114" y2="110" strokeDasharray="20 5 6 3" />
            <line x1="132" y1="150" x2="98" y2="65" strokeDasharray="14 4" />
            <line x1="120" y1="115" x2="88" y2="28" strokeDasharray="18 3" />

            {/* Cross-hatch counter scratches */}
            <line x1="118" y1="195" x2="152" y2="160" strokeDasharray="12 4" opacity="0.55" />
            <line x1="108" y1="150" x2="138" y2="118" strokeDasharray="14 3" opacity="0.60" />
            <line x1="96" y1="105" x2="124" y2="72" strokeDasharray="10 3" opacity="0.50" />

            {/* Vertical hairline scratch marks */}
            <line x1="140" y1="218" x2="136" y2="155" opacity="0.4" />
            <line x1="122" y1="170" x2="118" y2="105" opacity="0.45" />
            <line x1="104" y1="120" x2="98" y2="50" opacity="0.4" />
          </g>

          {/* Front Face Hollow Polygon - Sharp & Clean with tight subtle bloom */}
          <polygon
            points="75,0 95,0 165,220 128,220 112,165 52,165 37,220 0,220"
            fill="none"
            stroke="url(#goldWireLine)"
            strokeWidth="1.25"
            filter="url(#goldSubtleGlow)"
          />

          {/* Inner Triangle Cutout */}
          <polygon
            points="85,60 108,125 62,125"
            fill="#050505"
            stroke="url(#goldWireLine)"
            strokeWidth="1.15"
            filter="url(#goldSubtleGlow)"
          />

          {/* CAD Technical Detailing: Ruler Tick Marks on Outer Left Leg */}
          <g stroke="rgba(245, 212, 150, 0.70)" strokeWidth="0.75">
            <line x1="0" y1="220" x2="-6" y2="217" />
            <line x1="10" y1="190" x2="4" y2="188" />
            <line x1="20" y1="160" x2="14" y2="158" />
            <line x1="30" y1="130" x2="24" y2="128" />
            <line x1="40" y1="100" x2="34" y2="98" />
            <line x1="50" y1="70" x2="44" y2="68" />
            <line x1="60" y1="40" x2="54" y2="38" />
            <line x1="75" y1="0" x2="69" y2="-2" />
          </g>

          {/* Diagonal Crossbar Scratches */}
          <g stroke="rgba(216, 167, 94, 0.55)" strokeWidth="0.65" strokeDasharray="3 3">
            <line x1="52" y1="145" x2="112" y2="145" />
            <line x1="56" y1="155" x2="108" y2="155" />
            <line x1="58" y1="145" x2="78" y2="165" />
            <line x1="82" y1="145" x2="102" y2="165" />
            <line x1="75" y1="165" x2="95" y2="145" />
          </g>

          {/* Vertex Corner Nodes */}
          <circle cx="75" cy="0" r="1.8" fill="#fff4d0" filter="url(#goldSubtleGlow)" />
          <circle cx="95" cy="0" r="1.8" fill="#fff4d0" filter="url(#goldSubtleGlow)" />
          <circle cx="0" cy="220" r="1.8" fill="#fff4d0" filter="url(#goldSubtleGlow)" />
          <circle cx="165" cy="220" r="1.8" fill="#fff4d0" filter="url(#goldSubtleGlow)" />
          <circle cx="85" cy="60" r="1.5" fill="#d8a75e" />
        </g>

        {/* =========================================================================
            LETTER 2: 'N' (MID-LEFT - HEAVILY SCRATCHED CAD WIREFRAME COLUMNS)
        ========================================================================= */}
        <g transform="translate(390, 145) rotate(-2.5)">
          {/* 3D Extrusion Depth Faces */}
          <g fill="url(#hollowDarkFill)" stroke="rgba(195, 148, 80, 0.40)" strokeWidth="0.85">
            <polygon points="0,0 38,0 66,-20 28,-20" />
            <polygon points="122,0 160,0 188,-20 150,-20" />
            <polygon points="160,0 160,225 188,205 188,-20" />
            <polygon points="38,0 160,225 188,205 66,-20" opacity="0.30" />
          </g>

          {/* Wireframe Rib Lines on Right Pillar */}
          <g stroke="rgba(195, 148, 80, 0.45)" strokeWidth="0.7">
            <line x1="160" y1="55" x2="188" y2="35" />
            <line x1="160" y1="110" x2="188" y2="90" />
            <line x1="160" y1="165" x2="188" y2="145" />
          </g>

          {/* SCRATCHES: LEFT PILLAR (Multi-angle, varying lengths, broken cuts) */}
          <g stroke="url(#scratchGold)" strokeWidth="0.65">
            {/* Hairline near-vertical scratch marks */}
            <line x1="8" y1="12" x2="11" y2="215" strokeDasharray="24 5 12 4" />
            <line x1="16" y1="25" x2="14" y2="195" strokeDasharray="18 4 8 3" />
            <line x1="23" y1="8" x2="25" y2="220" strokeDasharray="30 6 15 4" />
            <line x1="30" y1="35" x2="28" y2="205" strokeDasharray="16 4 10 3" />

            {/* Diagonal cross-scratches / triangulation cuts */}
            <line x1="4" y1="30" x2="34" y2="78" strokeDasharray="12 3" opacity="0.55" />
            <line x1="34" y1="65" x2="5" y2="115" strokeDasharray="15 4" opacity="0.60" />
            <line x1="5" y1="110" x2="33" y2="158" strokeDasharray="14 3" opacity="0.55" />
            <line x1="33" y1="150" x2="6" y2="198" strokeDasharray="16 4" opacity="0.60" />
            <line x1="6" y1="190" x2="32" y2="222" strokeDasharray="10 3" opacity="0.50" />

            {/* Fine offset micro-scratches */}
            <line x1="12" y1="55" x2="26" y2="95" opacity="0.45" />
            <line x1="28" y1="125" x2="14" y2="165" opacity="0.45" />
          </g>

          {/* SCRATCHES: RIGHT PILLAR */}
          <g stroke="url(#scratchGold)" strokeWidth="0.65">
            {/* Hairline near-vertical scratch marks */}
            <line x1="128" y1="15" x2="131" y2="218" strokeDasharray="22 5 10 3" />
            <line x1="137" y1="8" x2="135" y2="222" strokeDasharray="30 6 14 4" />
            <line x1="145" y1="30" x2="147" y2="200" strokeDasharray="18 4 8 3" />
            <line x1="153" y1="18" x2="151" y2="210" strokeDasharray="24 5 12 4" />

            {/* Diagonal cross-scratches / triangulation cuts */}
            <line x1="124" y1="25" x2="156" y2="75" strokeDasharray="14 3" opacity="0.55" />
            <line x1="156" y1="68" x2="125" y2="118" strokeDasharray="16 4" opacity="0.60" />
            <line x1="125" y1="112" x2="155" y2="162" strokeDasharray="15 3" opacity="0.55" />
            <line x1="156" y1="155" x2="126" y2="205" strokeDasharray="14 4" opacity="0.60" />

            {/* Fine micro-scratches */}
            <line x1="132" y1="60" x2="148" y2="100" opacity="0.45" />
            <line x1="150" y1="130" x2="134" y2="170" opacity="0.45" />
          </g>

          {/* SCRATCHES: DIAGONAL CROSS BEAM */}
          <g stroke="url(#scratchGold)" strokeWidth="0.65">
            {/* Longitudinal scratches down the diagonal */}
            <line x1="45" y1="12" x2="130" y2="178" strokeDasharray="28 6 12 4" />
            <line x1="54" y1="25" x2="140" y2="192" strokeDasharray="22 5 16 3" />
            <line x1="40" y1="35" x2="122" y2="195" strokeDasharray="18 4" opacity="0.5" />

            {/* Angular cross-cut scratches */}
            <line x1="52" y1="52" x2="68" y2="34" strokeDasharray="8 3" opacity="0.55" />
            <line x1="72" y1="90" x2="88" y2="72" strokeDasharray="9 3" opacity="0.60" />
            <line x1="92" y1="128" x2="108" y2="110" strokeDasharray="8 3" opacity="0.55" />
            <line x1="112" y1="166" x2="128" y2="148" strokeDasharray="9 3" opacity="0.50" />
          </g>

          {/* Front Face Hollow Polygon - Sharp wireframe contour */}
          <polygon
            points="0,0 38,0 122,160 122,0 160,0 160,225 122,225 38,65 38,225 0,225"
            fill="none"
            stroke="url(#goldWireLine)"
            strokeWidth="1.25"
            filter="url(#goldSubtleGlow)"
          />

          {/* Diamond Flare Spark on Top Left of N (Exactly like reference pic) */}
          <g transform="translate(18, -4)" filter="url(#starFlareGlow)">
            <path
              d="M 0 -13 Q 0 0 13 0 Q 0 0 0 13 Q 0 0 -13 0 Q 0 0 0 -13 Z"
              fill="#fff9e6"
            />
            <circle cx="0" cy="0" r="2.4" fill="#ffffff" />
            <line x1="-32" y1="0" x2="32" y2="0" stroke="#fff4d0" strokeWidth="1.1" opacity="0.95" />
            <line x1="0" y1="-32" x2="0" y2="32" stroke="#fff4d0" strokeWidth="1.1" opacity="0.95" />
          </g>

          {/* Vertex Corner Nodes */}
          <circle cx="0" cy="0" r="1.8" fill="#fff4d0" filter="url(#goldSubtleGlow)" />
          <circle cx="160" cy="0" r="1.8" fill="#fff4d0" filter="url(#goldSubtleGlow)" />
          <circle cx="160" cy="225" r="1.8" fill="#fff4d0" filter="url(#goldSubtleGlow)" />
          <circle cx="0" cy="225" r="1.8" fill="#fff4d0" filter="url(#goldSubtleGlow)" />
        </g>

        {/* =========================================================================
            LETTER 3: 'A' (CENTER - BEHIND ROBOT WITH RADIANT APEX STAR GLINT)
        ========================================================================= */}
        <g transform="translate(625, 90)">
          {/* 3D Extrusion Depth Blocks */}
          <g fill="url(#hollowDarkFill)" stroke="rgba(195, 148, 80, 0.40)" strokeWidth="0.85">
            <polygon points="85,0 105,0 125,-22 105,-22" />
            <polygon points="105,0 185,245 205,223 125,-22" />
            <polygon points="85,0 0,245 20,223 105,-22" opacity="0.25" />
            <polygon points="56,165 128,165 148,143 76,143" fill="#050505" />
          </g>

          {/* Wireframe Rib Lines on Right Leg */}
          <g stroke="rgba(195, 148, 80, 0.45)" strokeWidth="0.7">
            <line x1="125" y1="60" x2="145" y2="38" />
            <line x1="145" y1="120" x2="165" y2="98" />
            <line x1="165" y1="180" x2="185" y2="158" />
            <line x1="185" y1="245" x2="205" y2="223" />
          </g>

          {/* MULTI-ANGLE SCRATCHES: CENTER A (Diagonal scratches & cross cuts) */}
          <g stroke="url(#scratchGold)" strokeWidth="0.65">
            {/* Left Leg Scratches */}
            <line x1="22" y1="235" x2="78" y2="35" strokeDasharray="24 6 12 4" />
            <line x1="32" y1="210" x2="85" y2="70" strokeDasharray="18 4 8 3" />
            <line x1="42" y1="175" x2="88" y2="105" strokeDasharray="14 3" />
            <line x1="68" y1="220" x2="28" y2="160" strokeDasharray="12 4" opacity="0.55" />
            <line x1="78" y1="160" x2="40" y2="115" strokeDasharray="14 3" opacity="0.60" />

            {/* Right Leg Scratches */}
            <line x1="168" y1="235" x2="112" y2="35" strokeDasharray="24 6 12 4" />
            <line x1="158" y1="210" x2="105" y2="70" strokeDasharray="18 4 8 3" />
            <line x1="148" y1="175" x2="102" y2="105" strokeDasharray="14 3" />
            <line x1="122" y1="220" x2="162" y2="160" strokeDasharray="12 4" opacity="0.55" />
            <line x1="112" y1="160" x2="150" y2="115" strokeDasharray="14 3" opacity="0.60" />

            {/* Vertical hairline axis */}
            <line x1="95" y1="8" x2="95" y2="65" strokeDasharray="4 3" opacity="0.5" />
            {/* Crossbar scratches */}
            <line x1="56" y1="165" x2="128" y2="165" strokeDasharray="6 3" />
            <line x1="60" y1="175" x2="124" y2="175" strokeDasharray="6 3" />
            <line x1="72" y1="165" x2="90" y2="185" opacity="0.5" />
            <line x1="112" y1="165" x2="94" y2="185" opacity="0.5" />
          </g>

          {/* Front Face Hollow Polygon */}
          <polygon
            points="85,0 105,0 185,245 145,245 128,185 56,185 40,245 0,245"
            fill="none"
            stroke="url(#goldApexHighlight)"
            strokeWidth="1.3"
            filter="url(#goldSubtleGlow)"
          />

          {/* Inner Triangle Cutout */}
          <polygon
            points="95,68 122,145 68,145"
            fill="#050505"
            stroke="url(#goldWireLine)"
            strokeWidth="1.15"
            filter="url(#goldSubtleGlow)"
          />

          {/* Diamond Flare on Apex (Prominent star glint at the very top of A) */}
          <g transform="translate(95, 0)" filter="url(#starFlareGlow)">
            <path
              d="M 0 -16 Q 0 0 16 0 Q 0 0 0 16 Q 0 0 -16 0 Q 0 0 0 -16 Z"
              fill="#fff9e6"
            />
            <circle cx="0" cy="0" r="2.6" fill="#ffffff" />
            <line x1="-38" y1="0" x2="38" y2="0" stroke="#fff4d0" strokeWidth="1.2" opacity="0.95" />
            <line x1="0" y1="-38" x2="0" y2="38" stroke="#fff4d0" strokeWidth="1.2" opacity="0.95" />
          </g>

          {/* Vertex Nodes */}
          <circle cx="85" cy="0" r="1.8" fill="#fff4d0" filter="url(#goldSubtleGlow)" />
          <circle cx="105" cy="0" r="1.8" fill="#fff4d0" filter="url(#goldSubtleGlow)" />
          <circle cx="0" cy="245" r="1.8" fill="#fff4d0" filter="url(#goldSubtleGlow)" />
          <circle cx="185" cy="245" r="1.8" fill="#fff4d0" filter="url(#goldSubtleGlow)" />
        </g>

        {/* =========================================================================
            LETTER 4: 'R' (MID-RIGHT - SCRATCHED STEM & CURVED CONCENTRIC WIRE ARCS)
        ========================================================================= */}
        <g transform="translate(872, 145) rotate(2.5)">
          {/* 3D Extrusion Depth Faces */}
          <g fill="url(#hollowDarkFill)" stroke="rgba(195, 148, 80, 0.40)" strokeWidth="0.85">
            <polygon points="0,0 38,0 66,-20 28,-20" />
            <path d="M 105,0 C 145,0 175,25 175,60 C 175,95 145,120 105,120 L 133,100 C 163,100 193,75 193,40 C 193,5 163,-20 133,-20 Z" />
            <polygon points="105,120 170,225 198,205 133,100" />
          </g>

          {/* Wireframe Rib Lines on Diagonal Leg */}
          <g stroke="rgba(195, 148, 80, 0.45)" strokeWidth="0.7">
            <line x1="125" y1="150" x2="153" y2="130" />
            <line x1="145" y1="185" x2="173" y2="165" />
            <line x1="170" y1="225" x2="198" y2="205" />
          </g>

          {/* SCRATCHES: LEFT STEM */}
          <g stroke="url(#scratchGold)" strokeWidth="0.65">
            <line x1="9" y1="12" x2="12" y2="215" strokeDasharray="22 5 12 4" />
            <line x1="18" y1="8" x2="17" y2="222" strokeDasharray="28 6 14 3" />
            <line x1="27" y1="25" x2="29" y2="200" strokeDasharray="16 4 10 3" />

            {/* Cross-hatch scratches */}
            <line x1="5" y1="40" x2="33" y2="85" strokeDasharray="14 3" opacity="0.55" />
            <line x1="33" y1="80" x2="7" y2="130" strokeDasharray="15 4" opacity="0.60" />
            <line x1="6" y1="125" x2="34" y2="175" strokeDasharray="14 3" opacity="0.55" />
            <line x1="33" y1="170" x2="7" y2="218" strokeDasharray="16 4" opacity="0.60" />
          </g>

          {/* SCRATCHES: CURVED BOWL (Radial spoke scratches & concentric wire arcs) */}
          <g stroke="url(#scratchGold)" strokeWidth="0.65">
            {/* Concentric etched arcs */}
            <path
              d="M 45,45 C 95,45 152,50 152,60 C 152,70 95,75 45,75"
              fill="none"
              strokeDasharray="12 4 4 3"
              opacity="0.65"
            />
            <path
              d="M 45,55 C 90,55 140,55 140,60 C 140,65 90,65 45,65"
              fill="none"
              strokeDasharray="8 3"
              opacity="0.5"
            />

            {/* Radial scratch spokes */}
            <line x1="100" y1="35" x2="108" y2="2" strokeDasharray="6 3" />
            <line x1="125" y1="42" x2="155" y2="20" strokeDasharray="8 3" />
            <line x1="135" y1="60" x2="175" y2="60" strokeDasharray="8 3" />
            <line x1="125" y1="78" x2="155" y2="100" strokeDasharray="8 3" />
            <line x1="100" y1="85" x2="108" y2="118" strokeDasharray="6 3" />
          </g>

          {/* SCRATCHES: DIAGONAL LEG */}
          <g stroke="url(#scratchGold)" strokeWidth="0.65">
            <line x1="72" y1="128" x2="142" y2="225" strokeDasharray="22 5 12 4" />
            <line x1="86" y1="132" x2="155" y2="225" strokeDasharray="18 4 8 3" />
            <line x1="98" y1="138" x2="165" y2="220" strokeDasharray="14 3" opacity="0.5" />

            {/* Transverse cross scratches */}
            <line x1="78" y1="165" x2="110" y2="142" strokeDasharray="8 3" opacity="0.55" />
            <line x1="100" y1="195" x2="132" y2="172" strokeDasharray="9 3" opacity="0.60" />
            <line x1="122" y1="220" x2="154" y2="198" strokeDasharray="8 3" opacity="0.50" />
          </g>

          {/* Front Face Hollow Silhouette */}
          <path
            d="M 0,0 L 105,0 C 145,0 175,25 175,60 C 175,95 145,120 105,120 L 90,120 L 170,225 L 128,225 L 58,120 L 38,120 L 38,225 L 0,225 Z"
            fill="none"
            stroke="url(#goldWireLine)"
            strokeWidth="1.25"
            filter="url(#goldSubtleGlow)"
          />

          {/* Inner Semi-Circle Loop Cutout */}
          <path
            d="M 38,35 L 100,35 C 118,35 135,45 135,60 C 135,75 118,85 100,85 L 38,85 Z"
            fill="#050505"
            stroke="url(#goldWireLine)"
            strokeWidth="1.15"
            filter="url(#goldSubtleGlow)"
          />

          {/* Diamond Glint on R Shoulder Curve (Subtle sparkle like in pic) */}
          <g transform="translate(175, 60)" filter="url(#starFlareGlow)">
            <path
              d="M 0 -11 Q 0 0 11 0 Q 0 0 0 11 Q 0 0 -11 0 Q 0 0 0 -11 Z"
              fill="#fff9e6"
            />
            <circle cx="0" cy="0" r="2.0" fill="#ffffff" />
            <line x1="-24" y1="0" x2="24" y2="0" stroke="#fff4d0" strokeWidth="1.0" opacity="0.9" />
            <line x1="0" y1="-24" x2="0" y2="24" stroke="#fff4d0" strokeWidth="1.0" opacity="0.9" />
          </g>

          {/* Vertex Corner Nodes */}
          <circle cx="0" cy="0" r="1.8" fill="#fff4d0" filter="url(#goldSubtleGlow)" />
          <circle cx="105" cy="0" r="1.8" fill="#fff4d0" filter="url(#goldSubtleGlow)" />
          <circle cx="0" cy="225" r="1.8" fill="#fff4d0" filter="url(#goldSubtleGlow)" />
          <circle cx="170" cy="225" r="1.8" fill="#fff4d0" filter="url(#goldSubtleGlow)" />
        </g>

        {/* =========================================================================
            LETTER 5: 'C' (FAR RIGHT - CONCENTRIC SCRATCH ARCS & RADIAL TICKS)
        ========================================================================= */}
        <g transform="translate(1104, 180) rotate(5)">
          {/* 3D Extrusion Depth Faces */}
          <g fill="url(#hollowDarkFill)" stroke="rgba(195, 148, 80, 0.40)" strokeWidth="0.85">
            <polygon points="160,0 160,40 188,20 188,-20" />
            <path d="M 160,0 C 70,-10 0,60 0,115 C 0,170 70,230 160,225 L 188,205 C 98,210 28,150 28,95 C 28,40 98,-30 188,-20 Z" />
            <polygon points="160,185 160,225 188,205 188,165" />
          </g>

          {/* Wireframe Rib Lines on Outer Curve */}
          <g stroke="rgba(195, 148, 80, 0.45)" strokeWidth="0.7">
            <line x1="85" y1="10" x2="113" y2="-10" />
            <line x1="30" y1="50" x2="58" y2="30" />
            <line x1="0" y1="115" x2="28" y2="95" />
            <line x1="30" y1="175" x2="58" y2="155" />
            <line x1="85" y1="215" x2="113" y2="195" />
          </g>

          {/* SCRATCHES: CONCENTRIC ETCHED ARCS ALONG C */}
          <path
            d="M 160,18 C 75,5 16,58 16,115 C 16,172 75,225 160,212"
            fill="none"
            stroke="url(#scratchGold)"
            strokeWidth="0.65"
            strokeDasharray="24 6 12 4"
          />
          <path
            d="M 160,28 C 82,18 26,68 26,115 C 26,162 82,202 160,198"
            fill="none"
            stroke="url(#scratchGold)"
            strokeWidth="0.65"
            strokeDasharray="16 4 8 3"
          />
          <path
            d="M 160,36 C 88,30 35,76 35,115 C 35,154 88,185 160,186"
            fill="none"
            stroke="url(#scratchGold)"
            strokeWidth="0.6"
            strokeDasharray="10 3"
            opacity="0.5"
          />

          {/* SCRATCHES: RADIAL CROSS-CUTS ACROSS THE C CURVE */}
          <g stroke="url(#scratchGold)" strokeWidth="0.65">
            <line x1="120" y1="12" x2="120" y2="36" strokeDasharray="4 2" />
            <line x1="80" y1="22" x2="70" y2="55" strokeDasharray="5 2" />
            <line x1="42" y1="62" x2="65" y2="85" strokeDasharray="5 2" />
            <line x1="0" y1="115" x2="40" y2="115" strokeDasharray="6 3" />
            <line x1="42" y1="168" x2="65" y2="145" strokeDasharray="5 2" />
            <line x1="80" y1="202" x2="70" y2="175" strokeDasharray="5 2" />
            <line x1="120" y1="218" x2="120" y2="194" strokeDasharray="4 2" />

            {/* Diagonal triangulation scratch cuts */}
            <line x1="105" y1="18" x2="75" y2="48" strokeDasharray="8 3" opacity="0.55" />
            <line x1="68" y1="35" x2="38" y2="72" strokeDasharray="10 3" opacity="0.60" />
            <line x1="28" y1="85" x2="18" y2="135" strokeDasharray="8 3" opacity="0.55" />
            <line x1="22" y1="135" x2="48" y2="175" strokeDasharray="10 3" opacity="0.60" />
            <line x1="58" y1="172" x2="95" y2="208" strokeDasharray="9 3" opacity="0.55" />
          </g>

          {/* Front Face Hollow Arc */}
          <path
            d="M 160,0 C 70,-10 0,60 0,115 C 0,170 70,230 160,225 L 160,182 C 90,185 40,150 40,115 C 40,80 90,40 160,42 Z"
            fill="none"
            stroke="url(#goldWireLine)"
            strokeWidth="1.25"
            filter="url(#goldSubtleGlow)"
          />

          {/* CAD Ruler Ticks along Top and Bottom Tips */}
          <g stroke="rgba(245, 212, 150, 0.70)" strokeWidth="0.75">
            <line x1="160" y1="0" x2="166" y2="-3" />
            <line x1="160" y1="10" x2="165" y2="8" />
            <line x1="160" y1="20" x2="165" y2="18" />
            <line x1="160" y1="30" x2="165" y2="28" />
            <line x1="160" y1="40" x2="166" y2="43" />
          </g>

          {/* Diamond Glint on lower right corner of C (from reference pic) */}
          <g transform="translate(170, 225)" filter="url(#starFlareGlow)">
            <path
              d="M 0 -9 Q 0 0 9 0 Q 0 0 0 9 Q 0 0 -9 0 Q 0 0 0 -9 Z"
              fill="#fff9e6"
            />
            <circle cx="0" cy="0" r="1.8" fill="#ffffff" />
            <line x1="-20" y1="0" x2="20" y2="0" stroke="#fff4d0" strokeWidth="1.0" opacity="0.85" />
            <line x1="0" y1="-20" x2="0" y2="20" stroke="#fff4d0" strokeWidth="1.0" opacity="0.85" />
          </g>

          {/* Vertex Nodes */}
          <circle cx="160" cy="0" r="1.8" fill="#fff4d0" filter="url(#goldSubtleGlow)" />
          <circle cx="160" cy="42" r="1.5" fill="#d8a75e" />
          <circle cx="0" cy="115" r="1.8" fill="#fff4d0" filter="url(#goldSubtleGlow)" />
          <circle cx="160" cy="182" r="1.5" fill="#d8a75e" />
          <circle cx="160" cy="225" r="1.8" fill="#fff4d0" filter="url(#goldSubtleGlow)" />
        </g>
      </svg>
    </div>
  );
}
