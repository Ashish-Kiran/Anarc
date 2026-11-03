import React, { useEffect, useRef } from 'react';

const GRID = 24;
const REACT_DIST = 150;
const COLORS = {
  dormant: (alpha) => `rgba(170,170,170,${alpha})`,
  copper: '#D4AF37',
  cyan: '#C0C0C0',
};

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const snap = (value) => Math.round(value / GRID) * GRID;

function smoothBoost(distance, radius) {
  const t = clamp(1 - distance / radius, 0, 1);
  return t * t * (3 - 2 * t);
}

function lerpAngle(from, to, amount) {
  let difference = (to - from) % (Math.PI * 2);
  if (difference > Math.PI) difference -= Math.PI * 2;
  if (difference < -Math.PI) difference += Math.PI * 2;
  return from + difference * amount;
}

function distanceToSegment(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lengthSquared = dx * dx + dy * dy;
  const t = clamp(lengthSquared === 0 ? 0 : ((px - x1) * dx + (py - y1) * dy) / lengthSquared, 0, 1);
  return Math.hypot(px - (x1 + dx * t), py - (y1 + dy * t));
}

function buildBoard(width, height) {
  const traces = [];
  const pads = [];
  const traceCount = Math.floor((width * height) / 32000);

  for (let index = 0; index < traceCount; index += 1) {
    let x = snap(Math.random() * width);
    let y = snap(Math.random() * height);
    const points = [{ x, y }];
    const segments = 2 + Math.floor(Math.random() * 3);

    for (let segment = 0; segment < segments; segment += 1) {
      const length = GRID * (2 + Math.floor(Math.random() * 6));
      if (Math.random() < 0.5) {
        x = clamp(snap(x + (Math.random() < 0.5 ? -length : length)), 0, width);
      } else {
        y = clamp(snap(y + (Math.random() < 0.5 ? -length : length)), 0, height);
      }
      points.push({ x, y });
    }

    traces.push({ points, flow: 0 });
    pads.push(points[0], points[points.length - 1]);
  }

  const chips = Array.from({ length: Math.floor((width * height) / 150000) }, () => {
    const w = GRID * 3;
    const h = GRID * 2;
    return { x: snap(Math.random() * (width - w)), y: snap(Math.random() * (height - h)), w, h, seed: Math.random() * Math.PI * 2 };
  });

  const vias = Array.from({ length: Math.floor((width * height) / 26000) }, () => ({
    x: snap(Math.random() * width),
    y: snap(Math.random() * height),
  }));

  const turrets = Array.from({ length: Math.floor((width * height) / 420000) }, () => {
    const restAngle = -Math.PI / 2 + (Math.random() - 0.5) * 0.6;
    return {
      baseX: Math.random() * width, baseY: Math.random() * height,
      len1: 10 + Math.random() * 6, len2: 9 + Math.random() * 5,
      angle1: restAngle, angle2: restAngle, restAngle,
      ease1: 0.05 + Math.random() * 0.04, ease2: 0.03 + Math.random() * 0.03,
      idlePhaseA: Math.random() * 1000, idlePhaseB: Math.random() * 1000,
    };
  });

  return { traces, pads, chips, vias, turrets };
}

/** A full-container PCB canvas background. Place your application inside `children`. */
export default function PcbCircuitBackground({ children, className = '', style }) {
  const wrapperRef = useRef(null);
  const canvasRef = useRef(null);
  const worldRef = useRef({ traces: [], pads: [], chips: [], vias: [], turrets: [] });
  const pulsesRef = useRef([]);
  const mouseRef = useRef({ x: -9999, y: -9999, active: false });
  const animationFrameRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) return undefined;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let lastTime = performance.now();
    let lastPulseAt = 0;

    function setup() {
      const width = window.innerWidth;
      const height = window.innerHeight;
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * pixelRatio));
      canvas.height = Math.max(1, Math.floor(height * pixelRatio));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      context.lineCap = 'round';
      context.lineJoin = 'round';
      worldRef.current = buildBoard(width, height);
      pulsesRef.current = [];
    }

    function draw(now) {
      const delta = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const { traces, pads, chips, vias, turrets } = worldRef.current;
      const width = window.innerWidth;
      const height = window.innerHeight;
      const mouse = mouseRef.current;
      context.clearRect(0, 0, width, height);

      vias.forEach(({ x, y }) => {
        context.beginPath(); context.arc(x, y, 1, 0, Math.PI * 2);
        context.fillStyle = COLORS.dormant(0.12); context.fill();
      });

      chips.forEach(({ x, y, w, h }) => {
        context.fillStyle = '#080808';
        context.fillRect(x, y, w, h);
        context.strokeStyle = COLORS.dormant(0.24);
        context.lineWidth = 1;
        context.strokeRect(x, y, w, h);
      });

      traces.forEach((trace) => {
        const { points } = trace;
        let traceDistance = Infinity;
        for (let i = 0; i < points.length - 1; i += 1) {
          traceDistance = Math.min(traceDistance, distanceToSegment(mouse.x, mouse.y, points[i].x, points[i].y, points[i + 1].x, points[i + 1].y));
        }
        const boost = mouse.active ? smoothBoost(traceDistance, REACT_DIST) : 0;
        context.beginPath();
        context.moveTo(points[0].x, points[0].y);
        for (let i = 1; i < points.length; i += 1) context.lineTo(points[i].x, points[i].y);
        context.strokeStyle = boost > 0.05 ? `rgba(192,192,192,${0.25 + boost * 0.65})` : COLORS.dormant(0.14);
        context.lineWidth = boost > 0.05 ? 1.5 : 1;
        context.stroke();
      });

      pads.forEach(({ x, y }) => {
        const d = Math.hypot(x - mouse.x, y - mouse.y);
        const near = mouse.active && d < REACT_DIST;
        const b = near ? smoothBoost(d, REACT_DIST) : 0;
        context.beginPath();
        context.arc(x, y, near ? 2.5 + b * 2 : 1.8, 0, Math.PI * 2);
        context.fillStyle = near ? `rgba(217,154,91,${0.5 + b * 0.5})` : COLORS.dormant(0.26);
        context.fill();
      });

      if (!reducedMotion) {
        if (now - lastPulseAt > 1400 && pulsesRef.current.length < 12) {
          lastPulseAt = now;
          if (traces.length) {
            pulsesRef.current.push({ trace: traces[Math.floor(Math.random() * traces.length)], progress: 0, speed: 0.35 + Math.random() * 0.3 });
          }
        }
        pulsesRef.current = pulsesRef.current.filter((p) => {
          p.progress += delta * p.speed;
          if (p.progress >= 1) return false;
          const { points } = p.trace;
          const idx = Math.min(Math.floor(p.progress * (points.length - 1)), points.length - 2);
          const t = (p.progress * (points.length - 1)) - idx;
          const px = points[idx].x + (points[idx + 1].x - points[idx].x) * t;
          const py = points[idx].y + (points[idx + 1].y - points[idx].y) * t;
          context.beginPath();
          context.arc(px, py, 2, 0, Math.PI * 2);
          context.fillStyle = COLORS.copper;
          context.fill();
          return true;
        });
      }
    }

    const requestNextFrame = (now) => { draw(now); animationFrameRef.current = requestAnimationFrame(requestNextFrame); };
    const redraw = () => draw(performance.now());
    const onPointerMove = (event) => {
      mouseRef.current = { x: event.clientX, y: event.clientY, active: true };
      if (reducedMotion) redraw();
    };
    const onPointerLeave = () => { mouseRef.current.active = false; if (reducedMotion) redraw(); };
    const onResize = () => { setup(); redraw(); };

    setup();
    window.addEventListener('resize', onResize);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerleave', onPointerLeave);
    if (reducedMotion) redraw(); else animationFrameRef.current = requestAnimationFrame(requestNextFrame);

    return () => {
      cancelAnimationFrame(animationFrameRef.current);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
    };
  }, []);

  return (
    <div
      ref={wrapperRef}
      className={`relative min-h-screen w-full overflow-x-hidden bg-[linear-gradient(160deg,#080808_0%,#080808_55%,#080808_100%)] ${className}`}
      style={style}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 h-screen w-screen select-none"
      />
      <div className="relative z-10 w-full">{children}</div>
    </div>
  );
}
