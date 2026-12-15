import React, { useEffect, useRef, useState } from "react";
import { Sparkles, Compass, Eye, RefreshCw, ChevronDown } from "lucide-react";

/**
 * Procedurally generates 3D particle points forming a cybernetic / bionic face
 * with eyes, nose, lips, jawline, forehead, and cybernetic circuit traces.
 */
function generateBionicFaceParticles() {
  const particles = [];
  const addPoint = (x, y, z, colorType, size = 1.5, weight = 1) => {
    // Add jitter for organic point cloud dispersal
    const jitter = 1.2;
    particles.push({
      baseX: x + (Math.random() - 0.5) * jitter,
      baseY: y + (Math.random() - 0.5) * jitter,
      baseZ: z + (Math.random() - 0.5) * jitter,
      x: 0,
      y: 0,
      z: 0,
      vx: (Math.random() - 0.5) * 40,
      vy: -(20 + Math.random() * 60), // Upward floating drift
      vz: (Math.random() - 0.5) * 80 + 30, // Outward depth burst
      curlFreq: 0.02 + Math.random() * 0.03,
      curlPhase: Math.random() * Math.PI * 2,
      colorType, // 'cyan' | 'copper' | 'white' | 'slate'
      size,
      weight,
    });
  };

  // 1. Head Contour / Silhouette (Jaw to temples)
  for (let t = -Math.PI * 0.85; t <= Math.PI * 0.85; t += 0.03) {
    const rX = 85 + Math.sin(t * 2) * 5;
    const rY = 110 + (t > 0 ? -10 : 10);
    const x = Math.sin(t) * rX;
    const y = -Math.cos(t) * rY + 10;
    const z = -Math.abs(x) * 0.45;
    for (let l = 0; l < 3; l++) {
      addPoint(x * (1 - l * 0.03), y * (1 - l * 0.03), z, l === 0 ? "cyan" : "slate", 1.2);
    }
  }

  // 2. Forehead & Hairline Volume
  for (let row = 0; row < 6; row++) {
    const y = -65 - row * 8;
    const width = 75 - row * 5;
    for (let x = -width; x <= width; x += 4.5) {
      const z = -20 - (Math.abs(x) / width) * 25 + row * 3;
      addPoint(x, y, z, Math.random() < 0.25 ? "cyan" : "slate", 1.2);
    }
  }

  // 3. Eyebrows & Brow Ridge
  for (const side of [-1, 1]) {
    for (let t = 0; t <= 1; t += 0.04) {
      const x = side * (14 + t * 38);
      const y = -42 - Math.sin(t * Math.PI) * 8 + (side === 1 ? -1 : 0);
      const z = 12 - t * 10;
      addPoint(x, y, z, "white", 1.8);
      addPoint(x, y + 2, z - 2, "cyan", 1.2);
    }
  }

  // 4. Eyes & Pupils
  for (const side of [-1, 1]) {
    const eyeCenterX = side * 32;
    const eyeCenterY = -28;
    // Eye outline
    for (let a = 0; a < Math.PI * 2; a += 0.15) {
      const x = eyeCenterX + Math.cos(a) * 14;
      const y = eyeCenterY + Math.sin(a) * 6;
      const z = 10;
      addPoint(x, y, z, "cyan", 1.4);
    }
    // Glowing Pupil
    for (let r = 0; r <= 4; r += 1.5) {
      for (let a = 0; a < Math.PI * 2; a += 0.4) {
        addPoint(
          eyeCenterX + Math.cos(a) * r,
          eyeCenterY + Math.sin(a) * r,
          15,
          "white",
          2.0
        );
      }
    }
  }

  // 5. Nose Bridge & Tip
  for (let y = -36; y <= 12; y += 3) {
    const progress = (y + 36) / 48; // 0 to 1
    const width = 2 + progress * 5;
    const z = 12 + progress * 18; // Nose sticks outward in 3D
    addPoint(-width, y, z, "cyan", 1.3);
    addPoint(width, y, z, "cyan", 1.3);
    addPoint(0, y, z + 2, "white", 1.5);
  }
  // Nostrils / base
  for (let x = -14; x <= 14; x += 2.5) {
    addPoint(x, 15, 24 - Math.abs(x) * 0.8, "cyan", 1.3);
  }

  // 6. Lips & Mouth
  for (let t = -1; t <= 1; t += 0.05) {
    const x = t * 26;
    // Upper lip
    const yUpper = 36 - Math.cos(t * Math.PI) * 4 + (Math.abs(t) < 0.2 ? -1.5 : 0);
    addPoint(x, yUpper, 16 - Math.abs(t) * 10, "copper", 1.5);
    // Lower lip
    const yLower = 42 + Math.cos(t * Math.PI * 0.8) * 5;
    addPoint(x, yLower, 18 - Math.abs(t) * 10, "copper", 1.5);
    // Mouth seam
    addPoint(x, 39, 14 - Math.abs(t) * 8, "white", 1.2);
  }

  // 7. Chin & Jaw Contours
  for (let x = -18; x <= 18; x += 3) {
    const y = 62 + (x * x) * 0.02;
    addPoint(x, y, 14 - Math.abs(x) * 0.3, "cyan", 1.5);
  }

  // 8. Cheeks, Temples & Face Mesh Fill
  for (let row = -30; row <= 50; row += 6) {
    const span = 68 - Math.abs(row - 10) * 0.45;
    for (let x = -span; x <= span; x += 7) {
      // Exclude eye sockets and mouth core so features stay crisp
      const inEyeL = Math.hypot(x + 32, row + 28) < 14;
      const inEyeR = Math.hypot(x - 32, row + 28) < 14;
      const inMouth = Math.abs(x) < 22 && Math.abs(row - 39) < 8;
      if (!inEyeL && !inEyeR && !inMouth) {
        const depth = 8 - (Math.abs(x) / span) * 28 + (row > 0 ? (1 - Math.abs(x) / span) * 10 : 0);
        const isHighlight = Math.abs(x) > 38 && Math.random() < 0.2;
        addPoint(x, row, depth, isHighlight ? "copper" : "slate", 1.1, 0.7);
      }
    }
  }

  // 9. Cybernetic Circuit Traces (Circuit traces creeping across left ear & temple)
  const circuitNodes = [
    { x: -75, y: -20, z: -20 },
    { x: -65, y: 0, z: -10 },
    { x: -55, y: 15, z: 0 },
    { x: -45, y: 35, z: 8 },
    { x: -30, y: 55, z: 12 },
  ];
  for (let i = 0; i < circuitNodes.length - 1; i++) {
    const a = circuitNodes[i];
    const b = circuitNodes[i + 1];
    for (let s = 0; s <= 1; s += 0.08) {
      const px = a.x + (b.x - a.x) * s;
      const py = a.y + (b.y - a.y) * s;
      const pz = a.z + (b.z - a.z) * s;
      addPoint(px, py, pz, "copper", 2.0);
    }
  }

  return particles;
}

export default function ParticleFaceDispersal() {
  const sectionRef = useRef(null);
  const canvasRef = useRef(null);
  const particlesRef = useRef([]);
  const mouseRef = useRef({ x: -9999, y: -9999, active: false });
  const [scrollPercent, setScrollPercent] = useState(0);
  const [manualBoost, setManualBoost] = useState(0);

  useEffect(() => {
    // Generate initial point cloud
    particlesRef.current = generateBionicFaceParticles();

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

    // Track scroll progress along the 200vh section container
    const handleScroll = () => {
      if (!sectionRef.current) return;
      const rect = sectionRef.current.getBoundingClientRect();
      const totalScrollable = rect.height - window.innerHeight;
      if (totalScrollable <= 0) return;
      const currentScroll = -rect.top;
      const progress = Math.max(0, Math.min(1, currentScroll / totalScrollable));
      setScrollPercent(Math.round(progress * 100));
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

    // Mouse proximity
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

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseleave", handleMouseLeave);

    // ── Animation Loop ──
    let time = 0;
    const render = () => {
      time += 0.015;
      ctx.clearRect(0, 0, width, height);

      const centerX = width / 2;
      const centerY = height / 2 - 20;
      const scale = Math.min(width, height) / 360;

      // Combined deconstruction progress: Scroll progress + manual test boost
      const effectiveProgress = Math.min(
        1,
        Math.max(0, scrollPercent / 100 + manualBoost)
      );

      const mouse = mouseRef.current;
      const particles = particlesRef.current;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        // 3D Dispersion physics
        // As progress goes from 0 -> 1, particles fly outward, upward, and twist with curl noise
        const dispersionStrength = Math.pow(effectiveProgress, 1.4);
        const curlX = Math.sin(time * 2 + p.curlPhase) * 45 * dispersionStrength;
        const curlY = Math.cos(time * 1.8 + p.curlPhase) * 35 * dispersionStrength;

        // Current 3D position
        const curX = p.baseX + (p.vx * dispersionStrength * 4.5) + curlX;
        const curY = p.baseY + (p.vy * dispersionStrength * 3.8) + curlY;
        const curZ = p.baseZ + (p.vz * dispersionStrength * 4.0);

        // 3D Perspective Projection
        const fov = 380;
        const cameraDistance = 300;
        const zProj = fov / (fov + curZ + cameraDistance);

        let screenX = centerX + curX * scale * zProj * 1.3;
        let screenY = centerY + curY * scale * zProj * 1.3;

        // Interactive Mouse Repulsion & Swirl
        if (mouse.active) {
          const dx = screenX - mouse.x;
          const dy = screenY - mouse.y;
          const dist = Math.hypot(dx, dy);
          const maxDist = 120;
          if (dist < maxDist) {
            const force = (1 - dist / maxDist) * 35;
            screenX += (dx / dist) * force;
            screenY += (dy / dist) * force;
          }
        }

        // Color & Opacity mapping
        let r, g, b, alpha;
        if ((p.colorType === "cyan" || p.colorType === "silver")) {
          r = 192; g = 192; b = 192;
          alpha = 0.85;
        } else if (p.colorType === "copper") {
          r = 212; g = 175; b = 55;
          alpha = 0.9;
        } else if (p.colorType === "white") {
          r = 255;
          g = 255;
          b = 255;
          alpha = 0.95;
        } else {
          // slate cyber dust
          r = 120; g = 120; b = 125;
          alpha = 0.45;
        }

        // When dispersing, points flicker and fade into cyber sparks
        if (effectiveProgress > 0.05) {
          alpha = Math.max(0.1, alpha * (1 - effectiveProgress * 0.55));
          if (Math.random() < 0.08) alpha = 1.0; // random cyber twinkle
        }

        // Draw particle
        const size = Math.max(0.8, p.size * zProj * (1 + dispersionStrength * 0.4));
        ctx.beginPath();
        ctx.arc(screenX, screenY, size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${r},${g},${b},${alpha})`;
        ctx.fill();

        // Extra glow halo on bright landmark points
        if (((p.colorType === "cyan" || p.colorType === "silver") || p.colorType === "white") && p.size > 1.4 && effectiveProgress < 0.6) {
          ctx.shadowColor = "rgba(212,175,55,0.6)";
          ctx.shadowBlur = 8;
        } else {
          ctx.shadowBlur = 0;
        }
      }

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, [scrollPercent, manualBoost]);

  return (
    <section
      ref={sectionRef}
      className="relative w-full h-[220vh] bg-transparent text-[#e9eef2] font-['Sora',ui-sans-serif,sans-serif]"
    >
      {/* ── Sticky Viewport (Anchors to screen while scrolling through 220vh) ── */}
      <div className="sticky top-0 h-screen w-full overflow-hidden flex flex-col justify-between p-6 sm:p-12 pointer-events-none">
        
        {/* Top Header & HUD */}
        <div className="relative z-20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pointer-events-auto">
          <div className="flex items-center gap-2.5 px-4 py-1.5 rounded-full border border-white/10 bg-black/40 backdrop-blur-md">
            <span className="w-2 h-2 rounded-full bg-[#C0C0C0] animate-pulse" />
            <span className="text-xs font-mono font-bold tracking-widest text-[#C0C0C0] uppercase">
              POINT-CLOUD DISPERSION SYSTEM
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="px-3 py-1 rounded-lg border border-[#C0C0C0]/30 bg-[#080808]/60 text-xs font-mono text-[#C0C0C0]">
              DECONSTRUCTION: <span className="font-bold">{scrollPercent}%</span>
            </div>
            {/* Interactive manual trigger for testing */}
            <button
              onClick={() => setManualBoost((prev) => (prev > 0 ? 0 : 0.85))}
              className="flex items-center gap-1.5 px-3 py-1 rounded-lg border border-white/10 bg-white/5 hover:border-[#C0C0C0]/40 text-xs font-mono text-[#8a9aa6] hover:text-[#C0C0C0] transition-colors cursor-pointer"
              title="Toggle dispersion preview"
            >
              <RefreshCw className="w-3 h-3" />
              <span>{manualBoost > 0 ? "Assemble" : "Scatter"}</span>
            </button>
          </div>
        </div>

        {/* Center Title overlay (matches Sarthak Sharma's typography style) */}
        <div className="relative z-10 text-center max-w-3xl mx-auto my-auto pointer-events-none select-none">
          <p className="text-xs sm:text-sm font-mono tracking-[0.25em] text-[#D4AF37] uppercase mb-3">
            A PERSPECTIVE ON AUTONOMOUS SYSTEMS
          </p>
          <h1 className="text-4xl sm:text-6xl md:text-7xl font-bold tracking-tight text-white mb-4">
            The Human <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#C0C0C0] via-[#C0C0C0] to-[#D4AF37]">Core</span>
          </h1>
          <p className="text-xs sm:text-sm text-[#8a9aa6] max-w-xl mx-auto leading-relaxed">
            Every autonomous rover, differential chassis, and combat bot begins as a mental model before it atomizes into lines of ROS code and soldered logic.
          </p>
        </div>

        {/* Bottom Scroll Prompt */}
        <div className="relative z-20 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-[#55636d] pointer-events-auto">
          <div className="flex items-center gap-2">
            <Compass className="w-3.5 h-3.5 text-[#C0C0C0]" />
            <span>Interactive WebGL/Canvas Point Cloud · Move cursor to swirl</span>
          </div>
          <div className="flex items-center gap-2 text-[#C0C0C0] animate-bounce">
            <span>Scroll down to disperse the face</span>
            <ChevronDown className="w-4 h-4 text-[#C0C0C0]" />
          </div>
        </div>

        {/* ── Fixed Canvas ── */}
        <div className="absolute inset-0 z-0 pointer-events-auto">
          <canvas ref={canvasRef} className="w-full h-full block" />
        </div>
      </div>
    </section>
  );
}

