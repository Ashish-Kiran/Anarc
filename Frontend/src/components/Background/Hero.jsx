import React, { useEffect, useRef, useState } from "react";
import { Application } from "@splinetool/runtime";
import * as THREE from "three";
import Anarc3DLetters from "./Anarc3DLetters.jsx";

/**
 * Preload and prepare the official ANARC logo as a Three.js CanvasTexture.
 * Analyzes the logo pixels: if stencil-style dark, colorizes to radiant cyber-cyan (#C0C0C0)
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

        // If stencil is dark/black on transparent, tint it to warm amber-gold (#D4AF37)
        if (avgBrightness < 100) {
          for (let i = 0; i < data.length; i += 4) {
            if (data[i + 3] > 15) {
              data[i] = 212;     // R (Warm Amber Gold)
              data[i + 1] = 175; // G
              data[i + 2] = 55;  // B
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
                name.includes("shape 0") ||
                name.includes("shape 1") ||
                name.includes("logo") ||
                matName.includes("shape 0") ||
                matName.includes("shape 1") ||
                matName.includes("logo");

              if (isOldLogoNode) {
                child.visible = false;
                if (child.scale) child.scale.set(0, 0, 0);
                if ((name.includes("shape 0") || name.includes("logo")) && child.parent) {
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
            const sLogo = splineApp.findObjectByName?.("logo") || splineApp.findObjectByName?.("Logo");
            if (sLogo) { sLogo.visible = false; }
          } catch { }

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

          // 4. Robot Eyes: Light Gold (gentle cybernetic glow, not too bright)
          const lightGoldColor = new THREE.Color("#d8b26e"); // warm soft light gold

          if (splineApp._scene) {
            splineApp._scene.traverse((child) => {
              const name = (child.name || "").toLowerCase();
              const matName = (
                child.material?.name ||
                (Array.isArray(child.material) ? child.material.map((m) => m?.name).join(" ") : "")
              ).toLowerCase();

              // Warm any scene PointLight or DirectionalLight that reflects on the face
              if (child.isLight || child.type === "PointLight" || child.type === "DirectionalLight") {
                child.color.setHex(0xd8b26e);
              }

              // If an eye/visor/pupil object or material is found:
              if (
                name.includes("eye") ||
                name.includes("pupil") ||
                name.includes("visor") ||
                matName.includes("eye") ||
                matName.includes("pupil") ||
                matName.includes("visor")
              ) {
                const tintMat = (mat) => {
                  if (!mat) return;
                  if (mat.color) mat.color.copy(lightGoldColor);
                  if (mat.emissive) {
                    mat.emissive.copy(lightGoldColor);
                    mat.emissiveIntensity = 0.38; // Soft light gold, not overbright
                  }
                };
                if (Array.isArray(child.material)) {
                  child.material.forEach(tintMat);
                } else if (child.material) {
                  tintMat(child.material);
                }
              }
            });
          }

          // Mount subtle cybernetic light-gold robotic eye slits onto the robot's head
          let headNode =
            splineApp.findObjectByName?.("Head 2") ||
            splineApp.findObjectByName?.("Head") ||
            splineApp.findObjectByName?.("head");

          if (!headNode && splineApp._scene) {
            splineApp._scene.traverse((child) => {
              const name = (child.name || "").toLowerCase();
              if (name === "head 2" || name === "head") {
                headNode = child;
              }
            });
          }

          if (headNode && !headNode.getObjectByName("RobotLightGoldEyes")) {
            const eyesGroup = new THREE.Group();
            eyesGroup.name = "RobotLightGoldEyes";

            const eyeCanvas = document.createElement("canvas");
            eyeCanvas.width = 128;
            eyeCanvas.height = 64;
            const eCtx = eyeCanvas.getContext("2d");

            const drawPillEye = (cx, cy, w, h) => {
              const halo = eCtx.createRadialGradient(cx, cy, 2, cx, cy, w * 0.85);
              halo.addColorStop(0, "rgba(216, 178, 110, 0.42)");
              halo.addColorStop(0.5, "rgba(216, 178, 110, 0.15)");
              halo.addColorStop(1, "rgba(216, 178, 110, 0)");
              eCtx.fillStyle = halo;
              eCtx.beginPath();
              eCtx.arc(cx, cy, w * 0.85, 0, Math.PI * 2);
              eCtx.fill();

              eCtx.fillStyle = "#dfba6f";
              eCtx.beginPath();
              eCtx.roundRect(cx - w / 2, cy - h / 2, w, h, h / 2);
              eCtx.fill();

              eCtx.fillStyle = "rgba(255, 248, 230, 0.6)";
              eCtx.beginPath();
              eCtx.roundRect(cx - w / 2 + 2, cy - h / 4, w - 4, h / 2, h / 4);
              eCtx.fill();
            };

            drawPillEye(38, 32, 28, 7);
            drawPillEye(90, 32, 28, 7);

            const eyesTexture = new THREE.CanvasTexture(eyeCanvas);
            eyesTexture.colorSpace = THREE.SRGBColorSpace;

            let eyePlaneWidth = 36;
            let eyePlaneHeight = 18;
            let forwardZ = 38;
            let centerY = 10;

            let headMesh = headNode.geometry ? headNode : null;
            if (!headMesh && headNode.children) {
              headMesh = headNode.children.find((c) => c.geometry);
            }

            if (headMesh && headMesh.geometry) {
              headMesh.geometry.computeBoundingBox();
              const box = headMesh.geometry.boundingBox;
              if (box) {
                const size = new THREE.Vector3();
                box.getSize(size);
                const boxCenter = new THREE.Vector3();
                box.getCenter(boxCenter);
                if (size.x > 5 && size.x < 500) {
                  eyePlaneWidth = Math.max(20, size.x * 0.35);
                  eyePlaneHeight = eyePlaneWidth * 0.5;
                  forwardZ = Math.max(20, (box.max.z || size.z * 0.5) + 0.8);
                  centerY = boxCenter.y + size.y * 0.08;
                }
              }
            }

            const eyesGeo = new THREE.PlaneGeometry(eyePlaneWidth, eyePlaneHeight);
            const eyesMat = new THREE.MeshBasicMaterial({
              map: eyesTexture,
              transparent: true,
              opacity: 0.85,
              depthWrite: false,
              blending: THREE.AdditiveBlending,
              side: THREE.DoubleSide,
            });

            const eyesMesh = new THREE.Mesh(eyesGeo, eyesMat);
            eyesMesh.position.set(0, centerY, forwardZ);
            eyesGroup.add(eyesMesh);

            headNode.add(eyesGroup);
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
            className={`w-full h-full block bg-transparent relative z-10 transition-opacity duration-500 ${isLoaded ? "opacity-100" : "opacity-0 pointer-events-none"
              }`}
            style={{
              maskImage: "linear-gradient(to bottom, black 55%, rgba(0,0,0,0.7) 72%, transparent 92%)",
              WebkitMaskImage: "linear-gradient(to bottom, black 55%, rgba(0,0,0,0.7) 72%, transparent 92%)",
            }}
          />

          {/* Loading state */}
          {!isLoaded && !loadError && (
            <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 text-xs font-mono text-[#C0C0C0] pointer-events-none">
              <div className="w-8 h-8 rounded-full border-2 border-[#C0C0C0]/20 border-t-[#C0C0C0] animate-spin" />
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

      {/* ===== TYPOGRAPHY & ROYAL HERO ACTIONS ===== */}
      <div className="relative z-20 max-w-4xl mx-auto text-center flex flex-col items-center px-4 sm:px-6 -mt-3 sm:-mt-7 md:-mt-9">
        {/* Royal Majestic Headline */}
        <h1 className="font-['Cinzel',serif] text-2xl xs:text-3xl sm:text-4xl md:text-[3.25rem] font-bold tracking-[0.06em] text-white leading-[1.18] sm:leading-[1.14] drop-shadow-[0_4px_25px_rgba(0,0,0,0.9)]">
          We Forge The Machines That{" "}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FFF9E6] via-[#F3D08C] to-[#C8964E] font-extrabold drop-shadow-[0_0_35px_rgba(212,175,55,0.5)]">
            Learn To Move.
          </span>
        </h1>

        {/* Royal Majestic Subtitle */}
        <p className="mt-3 sm:mt-4 font-['Cinzel',serif] text-xs sm:text-sm md:text-[0.92rem] text-[#D4C8B5] max-w-2xl mx-auto leading-relaxed tracking-[0.05em] px-2 font-medium">
          Architects of sovereign rovers, autonomous systems, and precision avionics. Engineered from the crucible of{" "}
          <span className="text-[#F3D08C] font-semibold drop-shadow-[0_0_8px_rgba(212,175,55,0.3)]">solder smoke</span> and{" "}
          <span className="text-[#F3D08C] font-semibold drop-shadow-[0_0_8px_rgba(212,175,55,0.3)]">relentless craft</span>. Move cursor across the board.
        </p>

        {/* Refined Minimal Gold CTA Button */}
        <div className="mt-5 sm:mt-6">
          <button
            type="button"
            onClick={onCtaClick}
            className="group inline-flex items-center gap-2.5 sm:gap-3 px-7 sm:px-8 py-2.5 sm:py-3 rounded-full text-xs sm:text-sm font-['Cinzel',serif] font-semibold tracking-[0.14em] uppercase text-white bg-[#0a0a0a]/90 border border-[#D4AF37]/45 hover:border-[#D4AF37] hover:bg-[#141412] shadow-sm hover:shadow-[0_0_18px_rgba(212,175,55,0.25)] transition-all duration-300 cursor-pointer"
          >
            <span className="text-white group-hover:text-[#F3D08C] transition-colors">
              {ctaLabel}
            </span>
            <svg
              className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#D4AF37] transition-transform duration-300 group-hover:translate-x-1"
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

        {/* Clean, Subtle Telemetry Line */}
        <div className="mt-3.5 sm:mt-4 font-mono text-[10px] sm:text-xs text-[#8a8a8a] tracking-wider flex items-center justify-center gap-2 px-2 text-center">
          <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#D4AF37]/80 shrink-0" />
          <span className="truncate max-w-[280px] sm:max-w-none text-[#9a9a9a]">[ {meta} ]</span>
        </div>
      </div>

      {/* ===== REFINED MINIMAL GOLD EMBLEM DIVIDER ===== */}
      <div className="relative w-full max-w-3xl mt-5 sm:mt-6 mb-1 sm:mb-2 flex items-center justify-center px-6">
        <div className="absolute inset-0 flex items-center px-6 pointer-events-none">
          <div className="w-full h-px bg-gradient-to-r from-transparent via-[#D4AF37]/25 to-transparent" />
        </div>
        <div className="relative z-10 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#080808] border border-[#D4AF37]/40 hover:border-[#D4AF37]/80 flex items-center justify-center shadow-[0_0_12px_rgba(212,175,55,0.2)] hover:shadow-[0_0_20px_rgba(212,175,55,0.4)] transition-all cursor-pointer group">
          <img
            src="/AnarcLogo.png"
            alt="ANARC"
            className="w-4 h-4 sm:w-5 sm:h-5 object-contain opacity-75 group-hover:opacity-100 transition-all"
            style={{
              filter: "drop-shadow(0 0 4px rgba(212,175,55,0.5))",
            }}
            onError={(e) => { e.target.style.display = 'none'; }}
          />
        </div>
      </div>
    </section>
  );
}
