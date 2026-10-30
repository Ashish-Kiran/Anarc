import React, { useEffect, useRef, useState } from "react";
import { Cpu, Radio, RefreshCw, ChevronDown, Sparkles } from "lucide-react";

/**
 * Procedurally constructs the EXACT Fauna Robot silhouette as a high-density 3D Point Cloud:
 * - Tilted wide rectangular visor with smooth rounded corners
 * - Dual iconic binocular camera lens eyes with glowing optical concentric rings
 * - Top-mounted twin antennas with horizontal aerodynamic blades
 * - Articulated curved neck swivel bracket
 * - Rounded shoulder chassis with rotary dials and sensor ports
 * 
 * Theme Palette: ANARC Cyan (#5eeaf0), Warm Copper (#d99a5b), Electric Teal (#2da8b3), Starlight White (#ffffff).
 */
function buildFaunaRobotPointCloud() {
  const points = [];

  const addPoint = (x, y, z, colorType, size = 1.3, extraGlow = false) => {
    // Subtle physical jitter for authentic point cloud aesthetic
    const jitter = 0.6;
    const px = x + (Math.random() - 0.5) * jitter;
    const py = y + (Math.random() - 0.5) * jitter;
    const pz = z + (Math.random() - 0.5) * jitter;

    // 3D scatter trajectory (disperses outward, upward, and in depth)
    const angle = Math.atan2(py, px) + (Math.random() - 0.5) * 0.8;
    const radialSpeed = 40 + Math.random() * 70;

    let r = 94, g = 234, b = 240; // Default Cyan
    if (colorType && typeof colorType === "object" && colorType.r !== undefined) {
      r = colorType.r;
      g = colorType.g;
      b = colorType.b;
    } else if (colorType === "copper") {
      r = 217; g = 154; b = 91; // Warm PCB Copper
    } else if (colorType === "white") {
      r = 255; g = 255; b = 255; // White Core Optics
    } else if (colorType === "teal") {
      r = 45; g = 168; b = 179; // Deep Electric Teal
    } else if (colorType === "slate") {
      r = 120; g = 155; b = 175; // Subtle Chassis Gray
    }

    points.push({
      baseX: px,
      baseY: py,
      baseZ: pz,
      vx: Math.cos(angle) * radialSpeed + (Math.random() - 0.5) * 20,
      vy: -(25 + Math.random() * 65), // Upward floating lift
      vz: (Math.random() - 0.5) * 90 + 25, // 3D depth pop
      curlPhase: Math.random() * Math.PI * 2,
      r,
      g,
      b,
      size,
      colorType,
      extraGlow,
    });
  };

  // ─────────────────────────────────────────────────────────────
  // 1. VISOR HEAD (Tilted Rounded Rectangle)
  // ─────────────────────────────────────────────────────────────
  const visorTilt = -0.16; // Approx -9.2 degrees tilt matching the robot render
  const cosV = Math.cos(visorTilt);
  const sinV = Math.sin(visorTilt);

  const toVisorWorld = (localX, localY, localZ = 0) => {
    // Center of visor head in canvas space
    const originX = 10;
    const originY = -55;
    return {
      x: localX * cosV - localY * sinV + originX,
      y: localX * sinV + localY * cosV + originY,
      z: localZ,
    };
  };

  // Visor Dimensions
  const halfW = 145;
  const halfH = 48;
  const cornerR = 24;

  // Function to sample a rounded rectangle outline
  const sampleRoundedRect = (w, h, cr, zDepth, color, dotSize, step = 3) => {
    const innerW = w - cr;
    const innerH = h - cr;

    // Top and bottom horizontal segments
    for (let x = -innerW; x <= innerW; x += step) {
      const top = toVisorWorld(x, -h, zDepth);
      addPoint(top.x, top.y, top.z, color, dotSize);
      const btm = toVisorWorld(x, h, zDepth);
      addPoint(btm.x, btm.y, btm.z, color, dotSize);
    }
    // Left and right vertical segments
    for (let y = -innerH; y <= innerH; y += step) {
      const left = toVisorWorld(-w, y, zDepth);
      addPoint(left.x, left.y, left.z, color, dotSize);
      const right = toVisorWorld(w, y, zDepth);
      addPoint(right.x, right.y, right.z, color, dotSize);
    }
    // 4 Rounded Corners
    const corners = [
      { cx: innerW, cy: -innerH, startA: -Math.PI / 2, endA: 0 },
      { cx: innerW, cy: innerH, startA: 0, endA: Math.PI / 2 },
      { cx: -innerW, cy: innerH, startA: Math.PI / 2, endA: Math.PI },
      { cx: -innerW, cy: -innerH, startA: Math.PI, endA: (3 * Math.PI) / 2 },
    ];
    corners.forEach(({ cx, cy, startA, endA }) => {
      const arcLen = cr * (Math.PI / 2);
      const count = Math.ceil(arcLen / step);
      for (let i = 0; i <= count; i++) {
        const a = startA + (i / count) * (Math.PI / 2);
        const lx = cx + Math.cos(a) * cr;
        const ly = cy + Math.sin(a) * cr;
        const pt = toVisorWorld(lx, ly, zDepth);
        addPoint(pt.x, pt.y, pt.z, color, dotSize);
      }
    });
  };

  // 1A. Outer Visor Green Housing (Multiple layered rings for physical depth)
  sampleRoundedRect(halfW, halfH, cornerR, 20, "cyan", 1.6);
  sampleRoundedRect(halfW - 2, halfH - 2, cornerR - 1, 18, "teal", 1.2);
  sampleRoundedRect(halfW + 3, halfH + 3, cornerR + 2, 16, "cyan", 1.2);
  // Rear shell rim (gives 3D physical visor depth)
  sampleRoundedRect(halfW - 4, halfH - 4, cornerR - 2, -15, "slate", 1.1);

  // 1B. White Recessed Faceplate (Inner screen)
  const faceW = halfW - 12;
  const faceH = halfH - 10;
  sampleRoundedRect(faceW, faceH, cornerR - 6, 22, "white", 1.4);
  sampleRoundedRect(faceW - 2, faceH - 2, cornerR - 7, 21, "teal", 1.1);

  // Interior faceplate subtle dot mesh
  for (let ly = -(faceH - 8); ly <= (faceH - 8); ly += 9) {
    for (let lx = -(faceW - 14); lx <= (faceW - 14); lx += 8) {
      // Exclude lens socket areas so eyes stay prominent
      const distL = Math.hypot(lx - -48, ly - 0);
      const distR = Math.hypot(lx - 52, ly - 0);
      if (distL > 30 && distR > 30) {
        const pt = toVisorWorld(lx, ly, 19);
        addPoint(pt.x, pt.y, pt.z, Math.random() < 0.2 ? "white" : "slate", 0.95);
      }
    }
  }

  // ─────────────────────────────────────────────────────────────
  // 2. DUAL CAMERA LENS EYES (The iconic binocular optics)
  // ─────────────────────────────────────────────────────────────
  const lensCenters = [
    { localX: -48, localY: 0 }, // Left Camera Eye
    { localX: 52, localY: 0 },  // Right Camera Eye
  ];

  lensCenters.forEach(({ localX, localY }) => {
    // Outer Bezel Ring (Dark & Copper)
    for (let r = 24; r <= 27; r += 1.5) {
      for (let a = 0; a < Math.PI * 2; a += 0.16) {
        const lx = localX + Math.cos(a) * r;
        const ly = localY + Math.sin(a) * r;
        const pt = toVisorWorld(lx, ly, 23);
        addPoint(pt.x, pt.y, pt.z, "copper", 1.4);
      }
    }

    // Optical Glass Concentric Rings (Cyan & Teal)
    const glassRadii = [21, 18, 15, 12, 9, 6];
    glassRadii.forEach((gr, idx) => {
      const stepA = 0.18 + idx * 0.04;
      for (let a = 0; a < Math.PI * 2; a += stepA) {
        const lx = localX + Math.cos(a) * gr;
        const ly = localY + Math.sin(a) * gr;
        const pt = toVisorWorld(lx, ly, 25 + idx * 1.5);
        addPoint(pt.x, pt.y, pt.z, idx % 2 === 0 ? "cyan" : "teal", 1.3);
      }
    });

    // Intense White Lens Core / Iris Laser Emitter
    for (let a = 0; a < Math.PI * 2; a += 0.4) {
      const lx = localX + Math.cos(a) * 3;
      const ly = localY + Math.sin(a) * 3;
      const pt = toVisorWorld(lx, ly, 36);
      addPoint(pt.x, pt.y, pt.z, "white", 2.2, true);
    }
    const corePt = toVisorWorld(localX, localY, 38);
    addPoint(corePt.x, corePt.y, corePt.z, "white", 2.6, true);
  });

  // ─────────────────────────────────────────────────────────────
  // 3. TWIN TOP ANTENNAS (Yellow / Copper Aerodynamic Blades)
  // ─────────────────────────────────────────────────────────────
  const antennas = [
    {
      mountX: -110,
      stemAngle: -0.25,
      bladeStartX: -140,
      bladeEndX: -80,
    },
    {
      mountX: 95,
      stemAngle: 0.15,
      bladeStartX: 65,
      bladeEndX: 125,
    },
  ];

  antennas.forEach(({ mountX, stemAngle, bladeStartX, bladeEndX }) => {
    // Mount bracket on visor top edge
    for (let my = -halfH - 2; my >= -halfH - 12; my -= 2) {
      const pt = toVisorWorld(mountX, my, 20);
      addPoint(pt.x, pt.y, pt.z, "copper", 1.4);
    }

    // Slanted stem leading to top blade
    const stemTopY = -halfH - 18;
    for (let s = 0; s <= 1; s += 0.1) {
      const lx = mountX + s * 8 * Math.sin(stemAngle);
      const ly = -halfH - 8 - s * 12;
      const pt = toVisorWorld(lx, ly, 22);
      addPoint(pt.x, pt.y, pt.z, "copper", 1.5);
    }

    // Horizontal blade wing
    for (let bx = bladeStartX; bx <= bladeEndX; bx += 2.5) {
      const pt = toVisorWorld(bx, stemTopY, 24);
      addPoint(pt.x, pt.y, pt.z, "copper", 1.6);
      const ptUnder = toVisorWorld(bx, stemTopY + 2, 22);
      addPoint(ptUnder.x, ptUnder.y, ptUnder.z, "white", 1.2);
    }
  });

  // ─────────────────────────────────────────────────────────────
  // 4. ARTICULATED CURVED NECK JOINT
  // ─────────────────────────────────────────────────────────────
  // Swivel mounting knuckle under visor
  for (let ny = 8; ny <= 55; ny += 3) {
    const prog = (ny - 8) / 47; // 0 to 1
    const neckWidth = 24 - prog * 4;
    for (let nx = -neckWidth; nx <= neckWidth; nx += 3.5) {
      addPoint(nx + 8, ny - 25, 10 - prog * 8, prog < 0.3 ? "teal" : "slate", 1.2);
    }
    // Front hydraulic cylinder lines
    addPoint(-neckWidth + 8, ny - 25, 14, "cyan", 1.5);
    addPoint(neckWidth + 8, ny - 25, 14, "cyan", 1.5);
    addPoint(8, ny - 25, 16, "copper", 1.4);
  }

  // ─────────────────────────────────────────────────────────────
  // 5. SCULPTED CYBERNETIC BODY & GRADIENT TORSO CHASSIS
  // ─────────────────────────────────────────────────────────────
  // Smooth vertical color gradient (Vibrant Cyan -> Electric Teal -> Deep Slate Blue)
  const getBodyGradient = (y, intensity = 1.0, isAccent = false) => {
    if (isAccent) return "copper";
    // y ranges roughly from 20 (collar) to 210 (waist base)
    const t = Math.max(0, Math.min(1, (y - 20) / 190));
    let r, g, b;
    if (t < 0.45) {
      // 0 to 0.45: Cyan (#5eeaf0) -> Electric Teal (#2da8b3)
      const k = t / 0.45;
      r = Math.round(94 + (45 - 94) * k);
      g = Math.round(234 + (168 - 234) * k);
      b = Math.round(240 + (179 - 240) * k);
    } else {
      // 0.45 to 1: Electric Teal (#2da8b3) -> Deep Slate Blue (#4a7a9a)
      const k = (t - 0.45) / 0.55;
      r = Math.round(45 + (74 - 45) * k);
      g = Math.round(168 + (122 - 168) * k);
      b = Math.round(179 + (154 - 179) * k);
    }

    if (intensity > 1.0) {
      const boost = Math.min(1, intensity - 1.0);
      r = Math.round(r + (255 - r) * boost * 0.55);
      g = Math.round(g + (255 - g) * boost * 0.55);
      b = Math.round(b + (255 - b) * boost * 0.45);
    }

    return { r, g, b };
  };

  const bodyOriginX = 8; // Align with neck base

  // 5A. COLLAR & CLAVICLE YOKE ASSEMBLY
  // Curved collar ring encircling neck base
  for (let a = 0; a < Math.PI * 2; a += 0.12) {
    const cx = bodyOriginX + Math.cos(a) * 44;
    const cy = 30 + Math.sin(a) * 14;
    addPoint(cx, cy, 4 + Math.sin(a) * 8, a > Math.PI ? "copper" : getBodyGradient(cy, 1.2), 1.4);
  }
  // Dual clavicle armor crossbeams
  for (let x = -88; x <= 88; x += 3.5) {
    if (Math.abs(x) > 16) {
      const cy = 34 + Math.pow(Math.abs(x) / 88, 1.4) * 12;
      const cz = 18 - Math.pow(Math.abs(x) / 88, 2) * 10;
      addPoint(bodyOriginX + x, cy, cz, getBodyGradient(cy, 1.3), 1.45);
      addPoint(bodyOriginX + x, cy + 3.5, cz - 2, getBodyGradient(cy, 0.9), 1.1);
      // Clavicle joint rivets
      if (Math.abs(x) === 35 || Math.abs(x) === 70) {
        addPoint(bodyOriginX + x, cy - 2, cz + 2, "copper", 1.6);
      }
    }
  }

  // 5B. DUAL SCULPTED CHEST PLATES (Pectoral Armor)
  const drawChestPlate = (isLeft) => {
    const sign = isLeft ? -1 : 1;
    const xMin = 10;
    const xMax = 82;
    const yTop = 42;
    const yBtm = 94;

    // Beveled outer border of pectoral plate
    for (let y = yTop; y <= yBtm; y += 3) {
      const progY = (y - yTop) / (yBtm - yTop);
      const innerX = xMin + progY * 3;
      const outerX = xMax - Math.pow(progY - 0.45, 2) * 20;

      // Inner sternum border
      addPoint(bodyOriginX + sign * innerX, y, 20 - progY * 4, getBodyGradient(y, 1.3), 1.4);
      // Outer lateral border
      addPoint(bodyOriginX + sign * outerX, y, 10 - progY * 2, getBodyGradient(y, 1.2), 1.35);
    }
    // Top & bottom horizontal border rails
    for (let x = xMin; x <= xMax; x += 4) {
      addPoint(bodyOriginX + sign * x, yTop, 18, getBodyGradient(yTop, 1.35), 1.4);
      addPoint(bodyOriginX + sign * (x * 0.88), yBtm, 15, getBodyGradient(yBtm, 1.2), 1.3);
    }

    // Interior chest plate lattice dots with forward contour curvature
    for (let y = yTop + 6; y < yBtm - 4; y += 6.5) {
      const progY = (y - yTop) / (yBtm - yTop);
      const innerX = xMin + progY * 3 + 6;
      const outerX = xMax - Math.pow(progY - 0.45, 2) * 20 - 6;
      for (let x = innerX; x <= outerX; x += 6) {
        const cz = 22 - Math.pow((x - (innerX + outerX) / 2) / 25, 2) * 8 - progY * 4;
        addPoint(
          bodyOriginX + sign * x,
          y,
          cz,
          Math.random() < 0.2 ? "white" : getBodyGradient(y, 0.95),
          1.1
        );
      }
    }
  };
  drawChestPlate(true);  // Left Chest
  drawChestPlate(false); // Right Chest

  // Central Sternum Channel & Heat Vents (between pectorals)
  for (let sy = 42; sy <= 92; sy += 3.5) {
    addPoint(bodyOriginX, sy, 14, (sy % 7 < 4) ? "copper" : "white", 1.4);
    addPoint(bodyOriginX - 3.5, sy, 13, getBodyGradient(sy, 0.85), 1.05);
    addPoint(bodyOriginX + 3.5, sy, 13, getBodyGradient(sy, 0.85), 1.05);
  }

  // 5C. CENTRAL ARC REACTOR CORE (Glow Emitter)
  const coreY = 64;
  const coreZ = 24;
  // Outer reactor ring
  for (let r = 10; r <= 15; r += 2) {
    const stepA = r === 15 ? 0.2 : 0.28;
    for (let a = 0; a < Math.PI * 2; a += stepA) {
      const rx = bodyOriginX + Math.cos(a) * r;
      const ry = coreY + Math.sin(a) * r;
      addPoint(rx, ry, coreZ, r > 12 ? getBodyGradient(coreY, 1.4) : "cyan", 1.45);
    }
  }
  // Intense White Core Emitter
  for (let a = 0; a < Math.PI * 2; a += 0.5) {
    const rx = bodyOriginX + Math.cos(a) * 4;
    const ry = coreY + Math.sin(a) * 4;
    addPoint(rx, ry, coreZ + 3, "white", 2.0, true);
  }
  addPoint(bodyOriginX, coreY, coreZ + 4, "white", 2.6, true);

  // 5D. LAYERED SHOULDER PAULDRONS & ROTARY BEARING JOINTS
  const drawShoulder = (isLeft) => {
    const sign = isLeft ? -1 : 1;
    const pauldronCenterX = bodyOriginX + sign * 118;
    const pauldronCenterY = 58;

    // Curved Pauldron Armor Shell (Aerodynamic Deltoid Shield)
    for (let arc = 0; arc < 4; arc++) {
      const arcR = 36 + arc * 7;
      const startA = isLeft ? Math.PI * 0.75 : -Math.PI * 0.2;
      const endA = isLeft ? Math.PI * 1.55 : Math.PI * 0.45;
      for (let a = startA; a <= endA; a += 0.14) {
        const px = pauldronCenterX + Math.cos(a) * arcR * 0.75;
        const py = pauldronCenterY + Math.sin(a) * arcR * 0.55;
        const pz = 18 - arc * 5;
        const isRim = arc === 0 || arc === 3;
        addPoint(
          px,
          py,
          pz,
          isRim ? getBodyGradient(py, 1.35) : getBodyGradient(py, 1.0),
          isRim ? 1.45 : 1.15
        );
      }
    }

    // Heavy Shoulder Rotary Dial / Bearing Track
    for (let r = 0; r <= 22; r += 2.5) {
      const count = Math.max(8, Math.round(r * 1.8));
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2;
        const sx = pauldronCenterX + Math.cos(a) * r;
        const sy = pauldronCenterY + 16 + Math.sin(a) * r;
        const sz = 12 - r * 0.25;
        const color = (r > 18) ? "copper" : (r > 10) ? getBodyGradient(sy, 1.2) : "white";
        addPoint(sx, sy, sz, color, (r > 18 || r <= 4) ? 1.4 : 1.1);
      }
    }
  };
  drawShoulder(true);  // Left Pauldron
  drawShoulder(false); // Right Pauldron

  // 5E. ARTICULATED ARMS (Biceps, Elbow Knuckles, Forearms)
  const drawArm = (isLeft) => {
    const sign = isLeft ? -1 : 1;
    const armBaseX = bodyOriginX + sign * 118;

    // Bicep cylinder armor
    for (let ay = 76; ay <= 140; ay += 4) {
      const progY = (ay - 76) / 64;
      const armW = 16 - progY * 2;
      // Dual outer boundary edges
      addPoint(armBaseX - armW, ay, 8, getBodyGradient(ay, 1.25), 1.35);
      addPoint(armBaseX + armW, ay, 8, getBodyGradient(ay, 1.25), 1.35);
      // Front armor curvature
      addPoint(armBaseX, ay, 16, getBodyGradient(ay, 1.1), 1.2);
      // Hydraulic internal cylinder strut
      addPoint(armBaseX - sign * 5, ay, 11, "copper", 1.3);
      addPoint(armBaseX + sign * 5, ay, 11, getBodyGradient(ay, 0.9), 1.05);
    }

    // Elbow Rotary Joint Knuckle
    const elbowY = 145;
    for (let a = 0; a < Math.PI * 2; a += 0.24) {
      addPoint(armBaseX + Math.cos(a) * 11, elbowY + Math.sin(a) * 9, 10, "copper", 1.4);
      addPoint(armBaseX + Math.cos(a) * 6, elbowY + Math.sin(a) * 5, 12, "white", 1.3);
    }

    // Forearm Segment (Angling inward toward waist)
    for (let fy = 152; fy <= 196; fy += 4.5) {
      const prog = (fy - 152) / 44;
      const fx = armBaseX - sign * (prog * 18);
      const foreW = 14 - prog * 3;
      addPoint(fx - foreW, fy, 6, getBodyGradient(fy, 1.2), 1.35);
      addPoint(fx + foreW, fy, 6, getBodyGradient(fy, 1.2), 1.35);
      addPoint(fx, fy, 12, getBodyGradient(fy, 1.05), 1.15);
      addPoint(fx + sign * 3, fy, 9, (fy % 9 < 5) ? "copper" : "teal", 1.2);
    }
  };
  drawArm(true);  // Left Arm
  drawArm(false); // Right Arm

  // 5F. LATERAL RIBCAGE PANELS & AERODYNAMIC INTAKE SLATS
  for (let rib = 0; rib < 4; rib++) {
    const ry = 98 + rib * 11;
    for (let rx = 36; rx <= 78; rx += 3.5) {
      const slatProg = (rx - 36) / 42;
      const curveY = ry + slatProg * 6;
      const cz = 14 - slatProg * 12;
      // Left Rib Slat
      addPoint(bodyOriginX - rx, curveY, cz, getBodyGradient(curveY, 1.15), 1.25);
      // Right Rib Slat
      addPoint(bodyOriginX + rx, curveY, cz, getBodyGradient(curveY, 1.15), 1.25);
    }
  }

  // 5G. SEGMENTED MECHA ABDOMINAL CORE (3 Tapered Tiers)
  const abPlates = [
    { y1: 96, y2: 118, w1: 36, w2: 32 },  // Upper Abdomen
    { y1: 122, y2: 144, w1: 30, w2: 26 }, // Mid Abdomen
    { y1: 148, y2: 170, w1: 25, w2: 22 }, // Lower Abdomen
  ];

  abPlates.forEach(({ y1, y2, w1, w2 }, idx) => {
    // Outer beveled frame of ab plate
    for (let y = y1; y <= y2; y += 3) {
      const prog = (y - y1) / (y2 - y1);
      const w = w1 + (w2 - w1) * prog;
      addPoint(bodyOriginX - w, y, 14 - idx * 2, getBodyGradient(y, 1.25), 1.35);
      addPoint(bodyOriginX + w, y, 14 - idx * 2, getBodyGradient(y, 1.25), 1.35);
    }
    // Horizontal edge rails
    for (let x = -w1; x <= w1; x += 4) {
      addPoint(bodyOriginX + x, y1, 15 - idx * 2, getBodyGradient(y1, 1.2), 1.25);
    }
    for (let x = -w2; x <= w2; x += 4) {
      addPoint(bodyOriginX + x, y2, 13 - idx * 2, getBodyGradient(y2, 1.15), 1.2);
    }

    // Plate interior dots with forward convex contour
    for (let y = y1 + 3.5; y < y2 - 2; y += 4.5) {
      const prog = (y - y1) / (y2 - y1);
      const w = (w1 + (w2 - w1) * prog) - 5;
      for (let x = -w; x <= w; x += 5.5) {
        if (Math.abs(x) > 4) {
          const cz = 16 - idx * 2 - Math.pow(x / w, 2) * 5;
          addPoint(bodyOriginX + x, y, cz, getBodyGradient(y, 0.95), 1.05);
        }
      }
    }
  });

  // Central Spine Power Conduit & Linkage Nodes (runs down center of abs)
  for (let cy = 96; cy <= 170; cy += 3.5) {
    const isNode = cy % 14 < 4;
    addPoint(bodyOriginX, cy, 17, isNode ? "copper" : "white", isNode ? 1.5 : 1.2);
    addPoint(bodyOriginX - 2.5, cy, 16, getBodyGradient(cy, 1.0), 1.05);
    addPoint(bodyOriginX + 2.5, cy, 16, getBodyGradient(cy, 1.0), 1.05);
  }

  // 5H. STRUCTURAL WAIST CHASSIS & HIP ROTARY HUBS
  const waistY = 175;
  // Waist Belt Contour Plates
  for (let y = waistY; y <= waistY + 20; y += 3) {
    const prog = (y - waistY) / 20;
    const beltW = 44 + prog * 10;
    addPoint(bodyOriginX - beltW, y, 10, getBodyGradient(y, 1.2), 1.35);
    addPoint(bodyOriginX + beltW, y, 10, getBodyGradient(y, 1.2), 1.35);
    for (let x = -beltW + 6; x <= beltW - 6; x += 6) {
      addPoint(bodyOriginX + x, y, 12, getBodyGradient(y, 0.9), 1.05);
    }
  }

  // Dual Hip Rotary Actuator Hubs
  [-52, 52].forEach((hipX) => {
    for (let a = 0; a < Math.PI * 2; a += 0.2) {
      const hx = bodyOriginX + hipX + Math.cos(a) * 14;
      const hy = waistY + 14 + Math.sin(a) * 12;
      addPoint(hx, hy, 12, "copper", 1.45);
      const innerHx = bodyOriginX + hipX + Math.cos(a) * 7;
      const innerHy = waistY + 14 + Math.sin(a) * 6;
      addPoint(innerHx, innerHy, 14, "white", 1.35);
    }
  });

  // Pelvic Base Taper (dissolves cleanly downward)
  for (let py = waistY + 22; py <= 212; py += 4) {
    const prog = (py - (waistY + 22)) / 15;
    const pw = 34 - prog * 12;
    for (let px = -pw; px <= pw; px += 4.5) {
      addPoint(bodyOriginX + px, py, 6, getBodyGradient(py, 0.85), 1.05);
    }
  }

  return points;
}

export default function RobotParticleDispersal() {
  const sectionRef = useRef(null);
  const canvasRef = useRef(null);
  const particlesRef = useRef([]);
  const mouseRef = useRef({ x: -9999, y: -9999, active: false });
  const [manualBoost, setManualBoost] = useState(0);
  const manualBoostRef = useRef(0);
  const deconstructionTargetRef = useRef(0.85);
  const [deconstructionPercent, setDeconstructionPercent] = useState(85);

  useEffect(() => {
    // Generate the exact robot point-cloud matrix once on mount
    particlesRef.current = buildFaunaRobotPointCloud();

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

    // Compute scroll-driven deconstruction:
    // 1. Away from the robot (above in Hero or far away): DECONSTRUCTION = 85%
    // 2. Getting close to the robot: quickly drops from 85% to 0%
    // 3. At the robot (reached and viewing): EXACTLY 0% (solid, zero scattering)
    // 4. Moving away (scrolling down past robot): smoothly increases back to 85%
    const handleScroll = () => {
      if (!sectionRef.current) return;
      const rect = sectionRef.current.getBoundingClientRect();
      const H = window.innerHeight;
      const totalScrollable = rect.height - H;
      if (totalScrollable <= 0) return;

      let target = 0.85;

      if (manualBoostRef.current > 0) {
        target = manualBoostRef.current;
      } else if (rect.top > 0) {
        // User is above the robot (in Hero, approaching the robot):
        // Away (rect.top >= 0.5 * H) = 85% deconstruction
        // Getting close (0 < rect.top < 0.5 * H) = quickly decreases from 85% down to 0%
        const approachWindow = H * 0.5;
        if (rect.top >= approachWindow) {
          target = 0.85;
        } else {
          const ratio = rect.top / approachWindow;
          target = 0.85 * Math.pow(ratio, 1.35);
        }
      } else {
        // User has reached the robot & entered sticky viewing section (rect.top <= 0)
        const currentScroll = -rect.top;
        const progress = Math.max(0, Math.min(1, currentScroll / totalScrollable));

        // Sweet spot: 100% solid, fully assembled, zero scattering (first 28% of pinned scroll)
        const SWEET_SPOT = 0.28;

        if (progress <= SWEET_SPOT) {
          target = 0; // EXACTLY 0% scattering at the robot
        } else {
          // Moving away: deconstruction smoothly increases from 0% back to 85%
          const awayRatio = (progress - SWEET_SPOT) / (1 - SWEET_SPOT);
          target = Math.min(0.95, 0.85 * Math.pow(awayRatio, 1.15));
        }
      }

      deconstructionTargetRef.current = target;
      const pct = Math.round(target * 100);
      setDeconstructionPercent((prev) => (prev !== pct ? pct : prev));
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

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
    let curProgress = deconstructionTargetRef.current;

    const render = () => {
      time += 0.016;
      ctx.clearRect(0, 0, width, height);

      const centerX = width / 2;
      const centerY = height / 2 + 15;
      const scale = Math.min(width, height) / 380;

      const targetProgress = deconstructionTargetRef.current;
      // Fast, responsive interpolation towards target progress (but buttery smooth)
      curProgress += (targetProgress - curProgress) * 0.2;

      let effectiveProgress = curProgress;
      // When target is 0 (at the robot) and close, lock precisely at 0 so particles sit perfectly motionless
      if (targetProgress === 0 && effectiveProgress < 0.005) {
        effectiveProgress = 0;
        curProgress = 0;
      }

      const mouse = mouseRef.current;
      const particles = particlesRef.current;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        // 3D Dispersion Physics:
        // When effectiveProgress === 0, dispersion is 0 and particles sit in their EXACT resting positions!
        // Once scrolled past the viewing threshold or away, particles smoothly disperse outward into 3D space!
        let curX, curY, curZ;
        const dispersion = effectiveProgress > 0 ? Math.pow(effectiveProgress, 1.4) : 0;

        if (dispersion === 0) {
          curX = p.baseX;
          curY = p.baseY;
          curZ = p.baseZ;
        } else {
          const curlX = Math.sin(time * 2.2 + p.curlPhase) * 45 * dispersion;
          const curlY = Math.cos(time * 1.9 + p.curlPhase) * 35 * dispersion;

          curX = p.baseX + p.vx * dispersion * 4.4 + curlX;
          curY = p.baseY + p.vy * dispersion * 4.2 + curlY;
          curZ = p.baseZ + p.vz * dispersion * 4.0;
        }

        // 3D Perspective Projection
        const fov = 420;
        const cameraDistance = 320;
        const zProj = fov / (fov + curZ + cameraDistance);

        let screenX = centerX + curX * scale * zProj * 1.35;
        let screenY = centerY + curY * scale * zProj * 1.35;

        // Interactive Cursor Magnetic Deflection
        if (mouse.active) {
          const dx = screenX - mouse.x;
          const dy = screenY - mouse.y;
          const dist = Math.hypot(dx, dy);
          const maxDist = 120;
          if (dist < maxDist) {
            const force = (1 - dist / maxDist) * 34;
            screenX += (dx / dist) * force;
            screenY += (dy / dist) * force;
          }
        }

        // Particle Opacity & Dynamic Spark Twinkle
        let alpha = 0.85;
        if (effectiveProgress > 0.05) {
          alpha = Math.max(0.12, 1 - effectiveProgress * 0.45);
          if (Math.random() < 0.08) alpha = 1.0; // Random spark twinkle
        } else {
          // When fully assembled, lenses and key contours shine bright
          alpha = p.extraGlow ? 1.0 : 0.85;
        }

        const size = Math.max(0.75, p.size * zProj * (1 + dispersion * 0.45));
        ctx.beginPath();
        ctx.arc(screenX, screenY, size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.r},${p.g},${p.b},${alpha})`;
        ctx.fill();

        // High-intensity laser glow halo on camera lenses and core emitters
        if (p.extraGlow && effectiveProgress < 0.4) {
          ctx.shadowColor = "rgba(94,234,240,0.85)";
          ctx.shadowBlur = 10;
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
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative w-full h-[220vh] bg-transparent text-[#e9eef2] font-['Sora',ui-sans-serif,sans-serif]"
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden flex flex-col justify-between p-6 sm:p-12 pointer-events-none">
        
        {/* Top Header HUD */}
        <div className="relative z-20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pointer-events-auto">
          <div className="flex items-center gap-2.5 px-4 py-1.5 rounded-full border border-white/10 bg-black/50 backdrop-blur-md">
            <Cpu className="w-4 h-4 text-[#5eeaf0] animate-pulse" />
            <span className="text-xs font-mono font-bold tracking-widest text-[#8fd8dd] uppercase">
              HOLOGRAPHIC ROBOT CHASSIS · POINT-CLOUD MATRIX
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="px-3 py-1 rounded-lg border border-[#5eeaf0]/30 bg-[#07131d]/70 text-xs font-mono text-[#5eeaf0] backdrop-blur-md">
              DECONSTRUCTION: <span className="font-bold">{deconstructionPercent}%</span>
            </div>
            <button
              onClick={() => {
                setManualBoost((prev) => {
                  const next = prev > 0 ? 0 : 0.85;
                  manualBoostRef.current = next;
                  deconstructionTargetRef.current = next;
                  setDeconstructionPercent(Math.round(next * 100));
                  return next;
                });
              }}
              className="flex items-center gap-1.5 px-3 py-1 rounded-lg border border-white/10 bg-black/40 hover:border-[#5eeaf0]/40 text-xs font-mono text-[#8a9aa6] hover:text-[#5eeaf0] transition-colors cursor-pointer backdrop-blur-md"
              title="Toggle robot assembly / scatter"
            >
              <RefreshCw className="w-3 h-3" />
              <span>{manualBoost > 0 ? "Assemble Bot" : "Disperse Bot"}</span>
            </button>
          </div>
        </div>

        {/* Clean Header (Positioned at top so center is completely free for the robot!) */}
        <div className="relative z-20 text-center max-w-2xl mx-auto pointer-events-none select-none mt-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#d99a5b]/10 border border-[#d99a5b]/25 text-[#d99a5b] text-[11px] font-mono tracking-widest uppercase mb-2 backdrop-blur-sm">
            <Sparkles className="w-3 h-3 text-[#d99a5b]" />
            <span>SAC ROOM 204 · WHERE SILICON MEETS MOTION</span>
          </div>

          <h2 className="text-3xl sm:text-5xl font-bold tracking-tight text-white mb-2 drop-shadow-md">
            From Cold Steel to{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#5eeaf0] via-[#8fd8dd] to-[#d99a5b]">
              Autonomy.
            </span>
          </h2>
          <p className="text-xs sm:text-sm text-[#9eb2be] max-w-lg mx-auto font-sans leading-relaxed">
            Every autonomous rover, vision gimbal, and combat bot begins on the workbench before it takes its first autonomous breath.
          </p>
        </div>

        {/* Bottom Status Bar */}
        <div className="relative z-20 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-[#55636d] pointer-events-auto">
          <div className="flex items-center gap-2">
            <Radio className="w-3.5 h-3.5 text-[#5eeaf0]" />
            <span>Binocular Vision Chassis · Move cursor to perturb particles</span>
          </div>
          <div className="flex items-center gap-2 text-[#8fd8dd] animate-bounce">
            <span>Scroll down to shatter and disperse robot chassis</span>
            <ChevronDown className="w-4 h-4 text-[#5eeaf0]" />
          </div>
        </div>

        {/* ── Fixed Canvas: ONLY glowing cyan & copper dots forming the robot! NO raw image! ── */}
        <div className="absolute inset-0 z-0 pointer-events-auto flex items-center justify-center">
          <canvas ref={canvasRef} className="w-full h-full block" />
        </div>
      </div>
    </section>
  );
}
