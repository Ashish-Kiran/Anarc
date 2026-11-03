import React, { useEffect, useRef, useState } from "react";
import { Application } from "@splinetool/runtime";
import * as THREE from "three";
import Anarc3DLetters from "./Anarc3DLetters.jsx";

/**
 * Preload and prepare the official ANARC logo as a Three.js CanvasTexture.
 * Analyzes the logo pixels: if stencil-style dark, colorizes to radiant cyber-cyan (#8fd8dd)
 * so it integrates seamlessly and vibrantly with the dark robot chassis.
 */
function loadAnarcTexture() {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      try {
        const offscreen = document.createElement("canvas");
        const w = img.naturalWidth || 624;
        const h = img.naturalHeight || 624;
        offscreen.width = w;
        offscreen.height = h;
        const ctx = offscreen.getContext("2d");
        ctx.drawImage(img, 0, 0);

        const imgData = ctx.getImageData(0, 0, w, h);
        const data = imgData.data;

        // Calculate average brightness of visible pixels
        let visibleCount = 0;
        let totalBrightness = 0;
        for (let i = 0; i < data.length; i += 4) {
          if (data[i + 3] > 20) {
            visibleCount++;
            totalBrightness += (data[i] + data[i + 1] + data[i + 2]) / 3;
          }
        }
        const avgBrightness = visibleCount > 0 ? totalBrightness / visibleCount : 0;

        // If stencil is dark/black on transparent, tint it to luminous cyber-cyan (#8fd8dd)
        if (avgBrightness < 100) {
          for (let i = 0; i < data.length; i += 4) {
            if (data[i + 3] > 15) {
              data[i] = 143;     // R
              data[i + 1] = 216; // G (#8fd8dd cyan-teal)
              data[i + 2] = 221; // B
            }
          }
          ctx.putImageData(imgData, 0, 0);
        }

        const texture = new THREE.CanvasTexture(offscreen);
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.generateMipmaps = true;
        texture.minFilter = THREE.LinearMipmapLinearFilter;
        texture.magFilter = THREE.LinearFilter;
        texture.needsUpdate = true;
        resolve(texture);
      } catch (err) {
        console.warn("Could not process logo canvas texture, falling back to raw texture:", err);
        const loader = new THREE.TextureLoader();
        loader.load(
          "/AnarcLogo.png",
          (tex) => {
            tex.colorSpace = THREE.SRGBColorSpace;
            resolve(tex);
          },
          undefined,
          () => resolve(null)
        );
      }
    };
    img.onerror = () => {
      console.warn("Failed to load /AnarcLogo.png image");
      resolve(null);
    };
    img.src = "/AnarcLogo.png";
  });
}

export default function HeroSection({
  title = "We build the machines that",
  titleHighlight = "learn to move.",
  subtitle = "Autonomous rovers, embedded systems, and open builds from a lab that runs on solder smoke and late-night debugging. Move your cursor across the board.",
  ctaLabel = "Join Us",
  onCtaClick,
  meta = "Currently probing: line-follower & sand-rover-v2",
}) {
  const canvasRef = useRef(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let isMounted = true;
    let app = null;

    try {
      app = new Application(canvas);

      const configureScene = (splineApp, logoTexture) => {
        try {
          splineApp.setBackgroundColor("transparent");
          if (splineApp._scene?.activePage?.bgColor) {
            splineApp._scene.activePage.bgColor.a = 0;
          }
          if (splineApp._renderer) {
            splineApp._renderer.clearAlphaOverride = 0;
            if (typeof splineApp._renderer.setClearAlpha === "function") {
              splineApp._renderer.setClearAlpha(0);
            }
          }

          // Global mouse tracking across entire window
          if (typeof splineApp.setGlobalEvents === "function") {
            splineApp.setGlobalEvents(true);
          }

          // 1. Hide built-in background/floor/backdrop objects
          if (typeof splineApp.getAllObjects === "function") {
            const all = splineApp.getAllObjects();
            all.forEach((obj) => {
              const name = (obj.name || "").toLowerCase();
              if (
                name.includes("background") ||
                name.includes("rectangle") ||
                name.includes("plane") ||
                name.includes("backdrop") ||
                name.includes("floor")
              ) {
                obj.visible = false;
              }
            });
          }

          // 2. Hide old geometric logo shapes immediately and collect mount points
          const oldLogoNodes = [];
          if (splineApp._scene) {
            splineApp._scene.traverse((child) => {
              const name = (child.name || "").toLowerCase();
              const matName = (
                child.material?.name ||
                (Array.isArray(child.material) ? child.material.map((m) => m?.name).join(" ") : "")
              ).toLowerCase();

              const isOldLogoNode =
                name === "shape 0" ||
                name === "shape 1" ||
                name.startsWith("shape 0") ||
                name.startsWith("shape 1") ||
                matName.includes("shape 0") ||
                matName.includes("shape 1");

              if (isOldLogoNode) {
                child.visible = false;
                if (child.scale) child.scale.set(0, 0, 0);
                if (name.includes("shape 0") && child.parent) {
                  oldLogoNodes.push(child);
                }
              }
            });
          }

          // Native Spline API suppression as second layer of defense
          try {
            const s0 = splineApp.findObjectByName?.("Shape 0");
            if (s0) { s0.visible = false; }
            const s1 = splineApp.findObjectByName?.("Shape 1");
            if (s1) { s1.visible = false; }
          } catch {}

          // 3. Mount ANARC logo badge directly onto the robot mesh
          if (logoTexture && oldLogoNodes.length > 0) {
            const mountedParents = new Set();

            oldLogoNodes.forEach((targetMesh) => {
              const parent = targetMesh.parent;
              if (!parent || mountedParents.has(parent)) return;
              mountedParents.add(parent);

              // Compute bounding box of Shape 0
              let badgeSize = 38;
              let centerLocal = new THREE.Vector3(0, 0, 0);
              let forwardZ = 0.8;

              if (targetMesh.geometry) {
                targetMesh.geometry.computeBoundingBox();
                const box = targetMesh.geometry.boundingBox;
                if (box) {
                  const size = new THREE.Vector3();
                  box.getSize(size);
                  const boxCenter = new THREE.Vector3();
                  box.getCenter(boxCenter);
                  const maxDim = Math.max(size.x, size.y);
                  if (maxDim > 1 && maxDim < 500) {
                    badgeSize = maxDim * 1.05;
                    centerLocal.copy(boxCenter);
                    forwardZ = Math.max(0.6, (size.z || 0) * 0.5 + 0.6);
                  }
                }
              }

              const badgeGeo = new THREE.PlaneGeometry(badgeSize, badgeSize);
              const badgeMat = new THREE.MeshBasicMaterial({
                map: logoTexture,
                transparent: true,
                depthWrite: false,
                polygonOffset: true,
                polygonOffsetFactor: -1,
                polygonOffsetUnits: -1,
                side: THREE.DoubleSide,
              });

              const badgeMesh = new THREE.Mesh(badgeGeo, badgeMat);
              badgeMesh.name = "AnarcEmblemBadge";

              // Align position, rotation, and scale with targetMesh
              const offset = centerLocal.clone();
              offset.z += forwardZ;
              offset.applyQuaternion(targetMesh.quaternion);
              if (targetMesh.scale) {
                offset.multiply(targetMesh.scale);
              }

              badgeMesh.position.copy(targetMesh.position).add(offset);
              badgeMesh.quaternion.copy(targetMesh.quaternion);
              if (targetMesh.scale) {
                badgeMesh.scale.copy(targetMesh.scale);
              }

              // Parent directly to targetMesh.parent so badge moves seamlessly with robot
              parent.add(badgeMesh);
            });
          }
        } catch (e) {
          console.warn("Scene configuration warning:", e);
        }
      };

      // Concurrently load the 3D scene and preload the ANARC logo texture
      const logoPromise = loadAnarcTexture();

      Promise.all([
        app
          .load("/robot-black.splinecode")
          .catch((err) => {
            console.warn("Local Spline load failed, falling back to CDN:", err);
            return app.load(
              "https://prod.spline.design/tYkR5peOOdOd2h9h/scene.splinecode"
            );
          }),
        logoPromise,
      ])
        .then(([_, logoTexture]) => {
          configureScene(app, logoTexture);
          // Wait for next animation frame so the initial rendered frame already includes the ANARC logo
          requestAnimationFrame(() => {
            if (isMounted) setIsLoaded(true);
          });
        })
        .catch((err) => {
          console.error("Failed to load black robot Spline scene:", err);
          if (isMounted) setLoadError(true);
        });
    } catch (e) {
      console.error("Spline application init error:", e);
      if (isMounted) setLoadError(true);
    }

    return () => {
      isMounted = false;
      if (app) {
        try {
          app.dispose();
        } catch {
          // Ignore cleanup errors
        }
      }
    };
  }, []);

  return (
    <section className="relative w-full min-h-[92dvh] bg-transparent text-white flex flex-col items-center justify-center overflow-hidden select-none pt-16 pb-4 sm:pt-20 sm:pb-6 px-4">
      <style>{`
        #robot-canvas-wrapper canvas {
          width: 100% !important;
          height: 100% !important;
          display: block;
          outline: none;
          background: transparent !important;
        }
      `}</style>

      {/* ===== ROBOT CONTAINER (ANCHORED WITH 3D LETTERS) ===== */}
      <div className="relative w-full flex flex-col items-center pt-0 sm:pt-4 md:pt-8">
        {/* Spline 3D Robot Container with ANARC letters anchored directly behind */}
        <div
          id="robot-canvas-wrapper"
          className="relative w-[280px] xs:w-[320px] sm:w-[380px] md:w-[460px] h-[270px] xs:h-[300px] sm:h-[380px] md:h-[420px] cursor-grab active:cursor-grabbing"
        >
          {/* 3D Holographic ANARC CAD Letters (Anchored right behind the robot!) */}
          <Anarc3DLetters />

          <canvas
            ref={canvasRef}
            className={`w-full h-full block bg-transparent relative z-10 transition-opacity duration-500 ${
              isLoaded ? "opacity-100" : "opacity-0 pointer-events-none"
            }`}
            style={{
              maskImage: "linear-gradient(to bottom, black 55%, rgba(0,0,0,0.7) 72%, transparent 92%)",
              WebkitMaskImage: "linear-gradient(to bottom, black 55%, rgba(0,0,0,0.7) 72%, transparent 92%)",
            }}
          />

          {/* Loading state */}
          {!isLoaded && !loadError && (
            <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 text-xs font-mono text-[#8fd8dd] pointer-events-none">
              <div className="w-8 h-8 rounded-full border-2 border-[#5eeaf0]/20 border-t-[#5eeaf0] animate-spin" />
              <span>Initializing...</span>
            </div>
          )}
          {loadError && (
            <div className="absolute inset-0 z-20 flex items-center justify-center text-xs font-mono text-red-400">
              Unable to load 3D scene.
            </div>
          )}
        </div>
      </div>

      {/* ===== TYPOGRAPHY ===== */}
      <div className="relative z-20 max-w-3xl mx-auto text-center flex flex-col items-center px-4 sm:px-6 -mt-2 sm:-mt-6">
        {/* Headline */}
        <h1 className="text-2xl xs:text-3xl sm:text-4xl md:text-[3.25rem] font-extrabold tracking-tight text-white leading-[1.18] sm:leading-[1.15]">
          {title}{" "}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#5eeaf0] via-[#38bdf8] to-[#0284c7]">
            {titleHighlight}
          </span>
        </h1>

        {/* Subtitle */}
        <p className="mt-3 sm:mt-5 text-xs sm:text-sm md:text-[0.95rem] text-slate-400 max-w-xl mx-auto leading-relaxed px-2">
          {subtitle}
        </p>

        {/* CTA Button */}
        <div className="mt-5 sm:mt-7">
          <button
            type="button"
            onClick={onCtaClick}
            className="group inline-flex items-center gap-2.5 sm:gap-3 px-6 sm:px-7 py-2.5 sm:py-3 rounded-xl text-xs sm:text-sm font-semibold text-white bg-[#0a1523]/90 border border-[#5eeaf0]/25 hover:border-[#5eeaf0]/70 hover:bg-[#0f2136] shadow-[0_4px_20px_rgba(0,0,0,0.5)] hover:shadow-[0_0_30px_rgba(94,234,240,0.25)] transition-all duration-300 cursor-pointer"
          >
            <span>{ctaLabel}</span>
            <svg
              className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#5eeaf0] transition-transform duration-300 group-hover:translate-x-1"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M14 5l7 7m0 0l-7 7m7-7H3"
              />
            </svg>
          </button>
        </div>

        {/* Telemetry line */}
        <div className="mt-3 sm:mt-5 font-mono text-[10px] sm:text-xs text-[#6b7c8a] tracking-wider flex items-center justify-center gap-2 px-2 text-center">
          <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#5eeaf0] shadow-[0_0_6px_#5eeaf0] shrink-0" />
          <span className="truncate max-w-[280px] sm:max-w-none">[ {meta} ]</span>
        </div>
      </div>

      {/* ===== BOTTOM DIVIDER WITH EMBLEM ===== */}
      <div className="relative w-full max-w-3xl mt-4 sm:mt-6 mb-1 sm:mb-2 flex items-center justify-center px-6">
        <div className="absolute inset-0 flex items-center px-6">
          <div className="w-full h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
        </div>
        <div className="relative z-10 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#050b13] border border-white/10 flex items-center justify-center shadow-[0_0_20px_rgba(0,0,0,0.8)]">
          <img src="/AnarcLogo.png" alt="" className="w-4 h-4 sm:w-5 sm:h-5 object-contain opacity-40" onError={(e) => { e.target.style.display = 'none'; }} />
        </div>
      </div>
    </section>
  );
}
