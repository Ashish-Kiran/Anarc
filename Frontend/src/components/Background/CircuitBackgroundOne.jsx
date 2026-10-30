import React, { useEffect, useRef } from 'react';

export default function CircuitBackgroundOne({ children }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let width, height;
    const mouse = { x: -9999, y: -9999 };
    const GRID = 24;
    const REACT_DIST = 160;
    
    let traces = [];
    let pads = [];
    let chips = [];
    let animationFrameId;

    const snap = (v) => Math.round(v / GRID) * GRID;

    const resize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    const buildBoard = () => {
      traces = [];
      pads = [];
      chips = [];

      const traceCount = Math.floor((width * height) / 50000);

      for (let i = 0; i < traceCount; i++) {
        let x = snap(Math.random() * width);
        let y = snap(Math.random() * height);
        const points = [{ x, y }];

        const segments = 2 + Math.floor(Math.random() * 3);
        for (let s = 0; s < segments; s++) {
          const horizontal = Math.random() < 0.5;
          const length = GRID * (2 + Math.floor(Math.random() * 6));
          if (horizontal) {
            x = snap(x + (Math.random() < 0.5 ? -length : length));
            x = Math.max(0, Math.min(width, x));
          } else {
            y = snap(y + (Math.random() < 0.5 ? -length : length));
            y = Math.max(0, Math.min(height, y));
          }
          points.push({ x, y });
        }

        traces.push({ points, flow: 0 });
        pads.push(points[0]);
        pads.push(points[points.length - 1]);
      }

      const chipCount = Math.floor((width * height) / 240000);
      for (let i = 0; i < chipCount; i++) {
        const w = GRID * 3, h = GRID * 2;
        chips.push({
          x: snap(Math.random() * (width - w)),
          y: snap(Math.random() * (height - h)),
          w, h
        });
      }
    };

    const handleMouseMove = (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };

    const handleMouseLeave = () => {
      mouse.x = -9999;
      mouse.y = -9999;
    };

    const handleResize = () => {
      resize();
      buildBoard();
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseleave', handleMouseLeave);
    window.addEventListener('resize', handleResize);

    resize();
    buildBoard();

    const pointToSegDist = (px, py, x1, y1, x2, y2) => {
      const dx = x2 - x1, dy = y2 - y1;
      const lenSq = dx * dx + dy * dy;
      let t = lenSq === 0 ? 0 : ((px - x1) * dx + (py - y1) * dy) / lenSq;
      t = Math.max(0, Math.min(1, t));
      const cx = x1 + t * dx, cy = y1 + t * dy;
      return Math.sqrt((px - cx) ** 2 + (py - cy) ** 2);
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      // Draw Chips
      for (const c of chips) {
        ctx.fillStyle = '#060d15';
        ctx.fillRect(c.x, c.y, c.w, c.h);
        ctx.strokeStyle = 'rgba(94, 234, 240, 0.25)';
        ctx.lineWidth = 1;
        ctx.strokeRect(c.x, c.y, c.w, c.h);

        ctx.fillStyle = 'rgba(217, 154, 91, 0.4)';
        for (let px = c.x + 6; px < c.x + c.w - 4; px += 8) {
          ctx.fillRect(px, c.y - 2, 4, 2);
          ctx.fillRect(px, c.y + c.h, 4, 2);
        }
      }

      // Draw Traces
      for (const tr of traces) {
        const pts = tr.points;
        let traceNear = false;
        let maxStrength = 0;

        for (let i = 0; i < pts.length - 1; i++) {
          const d = pointToSegDist(mouse.x, mouse.y, pts[i].x, pts[i].y, pts[i+1].x, pts[i+1].y);
          if (d < REACT_DIST) {
            traceNear = true;
            maxStrength = Math.max(maxStrength, 1 - d / REACT_DIST);
          }
        }

        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length; i++) {
          ctx.lineTo(pts[i].x, pts[i].y);
        }

        if (traceNear) {
          tr.flow = (tr.flow + 0.05) % 1;
          ctx.strokeStyle = `rgba(94, 234, 240, ${0.3 + maxStrength * 0.6})`;
          ctx.lineWidth = 1.5;
        } else {
          ctx.strokeStyle = 'rgba(110, 130, 160, 0.12)';
          ctx.lineWidth = 1;
        }
        ctx.stroke();
      }

      // Draw Pads
      for (const p of pads) {
        const dx = p.x - mouse.x, dy = p.y - mouse.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const near = dist < REACT_DIST;
        const strength = near ? 1 - dist / REACT_DIST : 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, near ? 2.5 + strength * 2 : 1.6, 0, Math.PI * 2);
        ctx.fillStyle = near
          ? `rgba(217, 154, 91, ${0.5 + strength * 0.5})`
          : 'rgba(110, 130, 160, 0.25)';
        ctx.fill();
      }

      animationFrameId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseleave', handleMouseLeave);
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-[#070b10]">
      {/* ── Fixed canvas behind content ── */}
      <canvas
        ref={canvasRef}
        className="fixed inset-0 z-0 pointer-events-none select-none w-screen h-screen"
      />
      {/* Subtle vignette */}
      <div className="fixed inset-0 z-0 pointer-events-none select-none bg-[radial-gradient(ellipse_at_center,transparent_40%,rgba(4,7,12,0.7)_100%)]" />

      {/* ── Content on top ── */}
      <div className="relative z-10 w-full">
        {children}
      </div>
    </div>
  );
}
