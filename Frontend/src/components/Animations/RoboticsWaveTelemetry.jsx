import React, { useEffect, useRef } from "react";

export default function RoboticsWaveTelemetry() {
  const canvasRef = useRef(null);
  const mouseRef = useRef({ x: -9999, y: -9999, active: false });

  const stats = [
    { value: "40+", label: "active builders" },
    { value: "12", label: "ongoing projects" },
    { value: "3", label: "workshops / semester" },
  ];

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

    // ─────────────────────────────────────────────────────────────
    // 3D SPHERICAL CONSTELLATION GLOBE (Theme: Cyan, Copper & Stardust)
    // ─────────────────────────────────────────────────────────────
    const SPHERE_COUNT = 1200;
    const SPHERE_R = 195;
    const constellationPoints = [];

    for (let i = 0; i < SPHERE_COUNT; i++) {
      // Fibonacci sphere distribution
      const phi = Math.acos(1 - (2 * (i + 0.5)) / SPHERE_COUNT);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const x = SPHERE_R * Math.sin(phi) * Math.cos(theta);
      const y = SPHERE_R * Math.sin(phi) * Math.sin(theta);
      const z = SPHERE_R * Math.cos(phi);
      const twinklePhase = Math.random() * Math.PI * 2;
      const baseAlpha = 0.35 + Math.random() * 0.55;
      const isSpark = Math.random() < 0.14;
      const size = isSpark ? 1.6 : 1.05;

      // Theme distribution: 65% Cyan, 25% Copper, 10% Pure White sparks
      const colorRoll = Math.random();
      let colorType = "cyan";
      if (colorRoll < 0.25) colorType = "copper";
      else if (colorRoll < 0.35) colorType = "white";

      constellationPoints.push({
        x,
        y,
        z,
        twinklePhase,
        baseAlpha,
        size,
        colorType,
      });
    }

    let time = 0;

    const render = () => {
      time += 0.016;
      ctx.clearRect(0, 0, width, height);

      const centerX = width / 2;
      const centerY = height / 2 - 10;
      const mouse = mouseRef.current;

      // 3D continuous gimbal rotation
      const rotY = time * 0.45;
      const rotX = Math.sin(time * 0.2) * 0.25 + 0.35;

      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);

      for (let i = 0; i < constellationPoints.length; i++) {
        const pt = constellationPoints[i];

        // Rotate Y
        const x1 = pt.x * cosY + pt.z * sinY;
        const y1 = pt.y;
        const z1 = -pt.x * sinY + pt.z * cosY;

        // Rotate X
        const x2 = x1;
        const y2 = y1 * cosX - z1 * sinX;
        const z2 = y1 * sinX + z1 * cosX;

        // 3D Perspective Projection
        const fov = 350;
        const scale = fov / (fov + z2 + 250);

        let scrX = centerX + x2 * scale;
        let scrY = centerY + y2 * scale;

        // Interactive cursor deflection
        if (mouse.active) {
          const dx = scrX - mouse.x;
          const dy = scrY - mouse.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 110) {
            const repel = (1 - dist / 110) * 18;
            scrX += (dx / dist) * repel;
            scrY += (dy / dist) * repel;
          }
        }

        // Depth brightness & color
        const depthNorm = (z2 + SPHERE_R) / (SPHERE_R * 2); // 0 (back) to 1 (front)
        const twinkle = Math.sin(time * 3 + pt.twinklePhase) * 0.15;
        const alpha = Math.max(0.12, Math.min(1.0, depthNorm * 0.85 + twinkle + 0.1));
        const size = Math.max(0.7, pt.size * scale * (0.8 + depthNorm * 0.75));

        let r = 94,
          g = 234,
          b = 240; // Default ANARC Cyan
        if (pt.colorType === "copper") {
          r = 217;
          g = 154;
          b = 91; // Warm Copper
        } else if (pt.colorType === "white") {
          r = 255;
          g = 255;
          b = 255; // White Starlight
        }

        ctx.beginPath();
        ctx.arc(scrX, scrY, size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${r},${g},${b},${alpha})`;
        ctx.fill();

        // Subtle glow on foreground sparks
        if (depthNorm > 0.8 && pt.colorType !== "slate") {
          ctx.shadowColor = `rgba(${r},${g},${b},0.6)`;
          ctx.shadowBlur = 6;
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
      canvas.removeEventListener("mousemove", handleMouseMove);
      canvas.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, []);

  return (
    <section className="relative w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 text-[#e9eef2] font-['Sora',ui-sans-serif,sans-serif]">
      {/* ── Outer Minimalist Glass Container ── */}
      <div className="relative rounded-3xl border border-white/10 bg-[rgba(6,11,18,0.7)] backdrop-blur-xl p-6 sm:p-8 lg:p-10 shadow-[0_20px_70px_rgba(0,0,0,0.6)]">
        
        {/* ── 2-Column Grid: ASIMOV on Left, 3D Particle Constellation on Right ── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          
          {/* ── LEFT COLUMN ── */}
          <div className="lg:col-span-7 flex flex-col justify-between">
            <div>
              {/* Badge & Eyebrow */}
              <div className="flex items-center gap-3 mb-4 sm:mb-5">
                <div className="flex items-center justify-center w-10 h-10 rounded-xl border border-[#5eeaf0]/40 bg-[#5eeaf0]/10 font-mono font-bold text-base text-[#5eeaf0] shadow-[0_0_20px_rgba(94,234,240,0.3)]">
                  A
                </div>
                <div>
                  <span className="block font-mono text-xs font-semibold tracking-[0.22em] text-[#8fd8dd] uppercase">
                    ASIMOV
                  </span>
                  <span className="text-[10px] font-mono text-[#55636d] tracking-wider uppercase">
                    NIT AGARTALA ROBOTICS
                  </span>
                </div>
              </div>

              {/* Title */}
              <h2 className="text-3xl sm:text-4xl lg:text-[46px] font-bold tracking-tight text-white leading-[1.1] mb-4 sm:mb-5">
                Solder, Simulate,{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#e07b39] via-[#f2b26a] to-[#5eeaf0]">
                  Ship.
                </span>
              </h2>

              {/* Description */}
              <p className="text-sm sm:text-base text-[#9eb2be] leading-relaxed max-w-xl mb-6 sm:mb-8">
                We're the robotics and embedded-systems club at NIT Agartala — a bench of soldering irons, oscilloscopes, and half-finished rovers where anyone curious about how machines move can start building. No prior experience required, just a willingness to debug at 1am.
              </p>

              {/* Stats Row */}
              <div className="flex flex-wrap items-center gap-6 sm:gap-12 pt-5 sm:pt-6 border-t border-white/10">
                {stats.map((stat) => (
                  <div key={stat.label} className="flex flex-col">
                    <span className="text-3xl sm:text-4xl font-bold font-mono text-white tracking-tight">
                      {stat.value}
                    </span>
                    <span className="text-xs font-mono text-[#6b7c89] tracking-wider uppercase mt-1">
                      {stat.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* ── RIGHT COLUMN: The 3D Rotating Particle Constellation Circle ── */}
          <div className="lg:col-span-5 flex flex-col items-center justify-center">
            <div className="relative w-full max-w-[440px] aspect-square flex items-center justify-center">
              
              {/* Canvas Viewport */}
              <canvas
                ref={canvasRef}
                className="w-full h-full block cursor-crosshair select-none"
              />

              {/* Underneath Subtitle Label */}
              <div className="absolute bottom-2 left-0 right-0 text-center pointer-events-none select-none">
                <span className="font-mono text-[11px] tracking-[0.45em] text-[#8a9aa6] uppercase">
                  C O N S T E L L A T I O N
                </span>
              </div>
            </div>

            {/* Subtle Pill */}
            <div className="mt-2 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.03] border border-white/10 text-[11px] font-mono text-[#8fd8dd]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#5eeaf0] animate-ping" />
              <span>3D ORBITAL MATRIX · MOVE CURSOR TO DEFLECT</span>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
}
