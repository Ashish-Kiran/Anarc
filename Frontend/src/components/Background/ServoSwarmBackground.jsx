import React, { useEffect, useRef } from 'react';

const COLORS = {
  dormant: (a) => `rgba(138,164,178,${a})`,
  copper: '#d99a5b',
  cyan: '#5eeaf0',
  blue: '#4a9eff',
};

const TRACK_RADIUS = 160;

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function smoothBoost(dist, radius) {
  const t = clamp(1 - dist / radius, 0, 1);
  return t * t * (3 - 2 * t);
}

// Shortest-path angle interpolation
function lerpAngle(a, b, t) {
  let diff = (b - a) % (Math.PI * 2);
  if (diff > Math.PI) diff -= Math.PI * 2;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return a + diff * t;
}

function buildSwarm(width, height) {
  const cell = width < 640 ? 170 : width < 1024 ? 210 : 250;
  const cols = Math.ceil(width / cell) + 1;
  const rows = Math.ceil(height / cell) + 1;

  const turrets = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (Math.random() < 0.22) continue;
      const jx = (Math.random() - 0.5) * cell * 0.5;
      const jy = (Math.random() - 0.5) * cell * 0.5;
      const restAngle = -Math.PI / 2 + (Math.random() - 0.5) * 0.6;
      turrets.push({
        baseX: c * cell + cell / 2 + jx,
        baseY: r * cell + cell / 2 + jy,
        len1: 14 + Math.random() * 8,
        len2: 12 + Math.random() * 7,
        angle1: restAngle,
        angle2: restAngle,
        restAngle,
        ease1: 0.05 + Math.random() * 0.04,
        ease2: 0.03 + Math.random() * 0.03,
        idlePhaseA: Math.random() * 1000,
        idlePhaseB: Math.random() * 1000,
        ledPhase: Math.random() * Math.PI * 2,
      });
    }
  }

  const links = [];
  for (let i = 0; i < turrets.length; i++) {
    for (let j = i + 1; j < turrets.length; j++) {
      const a = turrets[i];
      const b = turrets[j];
      const d = Math.hypot(a.baseX - b.baseX, a.baseY - b.baseY);
      if (d < cell * 1.25) links.push([a, b]);
    }
  }

  return { turrets, links };
}

export default function ServoSwarmBackground({ children, className = '', style = {} }) {
  const canvasRef = useRef(null);
  const worldRef = useRef({ turrets: [], links: [] });
  const mouseRef = useRef({ x: -9999, y: -9999, active: false });
  const rafRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const ctx = canvas.getContext('2d');
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function setup() {
      const width = window.innerWidth;
      const height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      worldRef.current = buildSwarm(width, height);
    }

    setup();
    window.addEventListener('resize', setup);

    function handleMove(e) {
      mouseRef.current.x = e.clientX;
      mouseRef.current.y = e.clientY;
      mouseRef.current.active = true;
    }
    function handleLeave() {
      mouseRef.current.active = false;
    }
    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerleave', handleLeave);

    let lastTime = performance.now();

    function frame(now) {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const { turrets, links } = worldRef.current;
      const width = window.innerWidth;
      const height = window.innerHeight;
      const mouse = mouseRef.current;
      const k = clamp(dt * 60, 0, 2);

      ctx.clearRect(0, 0, width, height);

      // Faint static mesh between nearby bases
      ctx.strokeStyle = COLORS.dormant(0.05);
      ctx.lineWidth = 1;
      ctx.shadowBlur = 0;
      for (const [a, b] of links) {
        ctx.beginPath();
        ctx.moveTo(a.baseX, a.baseY);
        ctx.lineTo(b.baseX, b.baseY);
        ctx.stroke();
      }

      for (let i = 0; i < turrets.length; i++) {
        const t = turrets[i];
        const dist = Math.hypot(mouse.x - t.baseX, mouse.y - t.baseY);
        const near = mouse.active && dist < TRACK_RADIUS;
        const boost = near ? smoothBoost(dist, TRACK_RADIUS) : 0;

        let targetAngle;
        if (near) {
          targetAngle = Math.atan2(mouse.y - t.baseY, mouse.x - t.baseX);
        } else {
          const idleT = (now * 0.0006) + t.idlePhaseA;
          targetAngle = t.restAngle + Math.sin(idleT) * 0.35;
        }

        t.angle1 = lerpAngle(t.angle1, targetAngle, t.ease1 * k);
        const midX = t.baseX + Math.cos(t.angle1) * t.len1;
        const midY = t.baseY + Math.sin(t.angle1) * t.len1;

        const targetAngle2 = targetAngle + (near ? Math.sin(now * 0.003 + t.idlePhaseB) * 0.12 : 0);
        t.angle2 = lerpAngle(t.angle2, targetAngle2, t.ease2 * k);
        const tipX = midX + Math.cos(t.angle2) * t.len2;
        const tipY = midY + Math.sin(t.angle2) * t.len2;

        // Base servo hub
        ctx.beginPath();
        ctx.arc(t.baseX, t.baseY, near ? 3.5 : 2.5, 0, Math.PI * 2);
        ctx.fillStyle = near ? COLORS.copper : COLORS.dormant(0.3);
        ctx.fill();

        // Joint link 1
        ctx.beginPath();
        ctx.moveTo(t.baseX, t.baseY);
        ctx.lineTo(midX, midY);
        ctx.strokeStyle = near ? `rgba(94, 234, 240, ${0.4 + boost * 0.6})` : COLORS.dormant(0.18);
        ctx.lineWidth = near ? 1.8 : 1.2;
        ctx.stroke();

        // Elbow joint
        ctx.beginPath();
        ctx.arc(midX, midY, near ? 2.5 : 1.8, 0, Math.PI * 2);
        ctx.fillStyle = near ? COLORS.cyan : COLORS.dormant(0.25);
        ctx.fill();

        // Joint link 2
        ctx.beginPath();
        ctx.moveTo(midX, midY);
        ctx.lineTo(tipX, tipY);
        ctx.strokeStyle = near ? `rgba(94, 234, 240, ${0.3 + boost * 0.5})` : COLORS.dormant(0.14);
        ctx.lineWidth = near ? 1.4 : 1.0;
        ctx.stroke();

        // Active sensor tip
        ctx.beginPath();
        ctx.arc(tipX, tipY, near ? 2.2 : 1.4, 0, Math.PI * 2);
        ctx.fillStyle = near ? COLORS.cyan : COLORS.dormant(0.3);
        ctx.fill();
      }

      if (!reducedMotion) {
        rafRef.current = requestAnimationFrame(frame);
      }
    }

    if (reducedMotion) {
      frame(performance.now());
    } else {
      rafRef.current = requestAnimationFrame(frame);
    }

    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener('resize', setup);
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerleave', handleLeave);
    };
  }, []);

  return (
    <div
      className={`relative min-h-screen w-full overflow-x-hidden bg-[linear-gradient(160deg,_#070a0e_0%,_#0c131b_55%,_#090d12_100%)] ${className}`}
      style={style}
    >
      <canvas
        ref={canvasRef}
        className="fixed inset-0 z-0 pointer-events-none select-none w-screen h-screen block"
      />
      <div className="fixed inset-0 z-0 pointer-events-none select-none bg-[radial-gradient(ellipse_at_center,_transparent_45%,_rgba(4,6,8,0.65)_100%)]" />

      {/* ── Content on top ── */}
      <div className="relative z-10 w-full">
        {children}
      </div>
    </div>
  );
}
