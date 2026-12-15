import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Maximize2,
  Cpu,
  Layers,
  Sparkles,
  ArrowUpRight,
  Compass,
  Play,
  Pause,
} from "lucide-react";
import { getActiveProjects } from "../firebase/dbService";

/**
 * Flagship ANARC Projects Catalog with high-res photos, specs, and CAD telemetry
 */
const DEFAULT_PROJECTS = [
  {
    id: "sand-rover-v3",
    indexNum: "01",
    title: "ASIMOV Sand-Rover V3",
    subtitle: "AUTONOMOUS PLANETARY EXPLORER",
    division: "PERCEPTION & MOBILITY",
    description:
      "A high-mobility planetary exploration rover designed for challenging sandy and rocky terrain. Equipped with independent 6-wheel brushless hub drives, an articulated rocker-bogie suspension, stereo vision depth cameras, and real-time point-cloud terrain mapping.",
    specs: [
      { label: "Architecture", val: "Rocker-Bogie 6WD" },
      { label: "Avionics Core", val: "STM32F4 + FreeRTOS" },
      { label: "Navigation", val: "3D LiDAR SLAM" },
      { label: "Telemetry", val: "2.4GHz ROS2 WebSocket" },
    ],
    pills: ["ROS 2", "STM32", "LiDAR SLAM", "CAN Bus", "SolidWorks"],
    githubUrl: "https://github.com",
    docsUrl: "/apply",
    images: [
      "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1581092335397-9583fe92d232?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1508739773434-c26b3d09e071?auto=format&fit=crop&w=1200&q=80",
    ],
  },
  {
    id: "aero-swarm",
    indexNum: "02",
    title: "Aero-Swarm Autonomous Drone",
    subtitle: "6-DOF TACTICAL RECONNAISSANCE",
    division: "AERO & SPATIAL PERCEPTION",
    description:
      "A carbon-fiber autonomous quadcopter engineered for indoor corridor navigation and GPS-denied environments. Features custom motor ESC controllers, edge YOLOv8 obstacle avoidance, optical flow odometry, and encrypted ground station links.",
    specs: [
      { label: "Airframe", val: "3K Carbon Fiber Monocoque" },
      { label: "Flight Controller", val: "PX4 Autopilot + Pixhawk" },
      { label: "Edge AI", val: "NVIDIA Jetson Orin Nano" },
      { label: "Flight Time", val: "28 Mins Hover Stable" },
    ],
    pills: ["PX4", "NVIDIA Jetson", "YOLOv8", "Optical Flow", "FreeRTOS"],
    githubUrl: "https://github.com",
    docsUrl: "/apply",
    images: [
      "https://images.unsplash.com/photo-1527977966376-1c8408f9f108?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1508614589041-895b88991e3e?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1473968512647-3e447244af8f?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1506947411487-a56738267384?auto=format&fit=crop&w=1200&q=80",
    ],
  },
  {
    id: "titan-quadruped",
    indexNum: "03",
    title: "Titan-X Dynamic Quadruped",
    subtitle: "ALL-TERRAIN BIOMIMETIC WALKER",
    division: "DYNAMICS & LOCOMOTION",
    description:
      "A 12-degree-of-freedom quadrupedal platform designed for agile traverse across rough, unpaved terrain and stair climbing. Features custom quasi-direct drive BLDC actuators, MIT Cheetah-inspired MPC balance control, and proprioceptive foot impact estimation.",
    specs: [
      { label: "Actuation", val: "12x Custom QDD Actuators" },
      { label: "Locomotion", val: "Convex MPC + Whole-Body Control" },
      { label: "Payload", val: "8.5 kg Continuous Load" },
      { label: "Battery", val: "24V 10Ah Li-Ion Custom Pack" },
    ],
    pills: ["Convex MPC", "QDD Actuators", "Kinematics", "CAN-FD", "Gazebo Sim"],
    githubUrl: "https://github.com",
    docsUrl: "/apply",
    images: [
      "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1516110833967-0b5716ca1387?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1535378917042-10a22c95931a?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1507146426996-ef05306b995a?auto=format&fit=crop&w=1200&q=80",
    ],
  },
  {
    id: "hydra-submersible",
    indexNum: "04",
    title: "Hydra-6 Autonomous Submersible",
    subtitle: "UNDERWATER ACOUSTIC SURVEYOR",
    division: "AQUATIC & SENSOR SYSTEMS",
    description:
      "A rated depth autonomous underwater vehicle (AUV) engineered for sub-surface bathymetry, water column inspection, and acoustic telemetry. Powered by a 6-thruster vector array with active depth PID holding and forward-looking imaging sonar.",
    specs: [
      { label: "Depth Rating", val: "40 Meters Hydrostatic" },
      { label: "Propulsion", val: "6-Thruster Vector Matrix" },
      { label: "Perception", val: "Acoustic Sonar + Depth Sensor" },
      { label: "Enclosure", val: "Hard-Anodized Aluminum 6061" },
    ],
    pills: ["AUV", "Vector Thrusters", "Acoustic Sonar", "PID Depth", "Waterproof CAN"],
    githubUrl: "https://github.com",
    docsUrl: "/apply",
    images: [
      "https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1508739773434-c26b3d09e071?auto=format&fit=crop&w=1200&q=80",
    ],
  },
  {
    id: "sentinel-arm",
    indexNum: "05",
    title: "Sentinel Collaborative Robo-Arm",
    subtitle: "7-DOF HIGH-PRECISION MANIPULATOR",
    division: "MANIPULATION & MECHATRONICS",
    description:
      "A 7-DOF harmonic-drive robotic arm created for precision payload grasping, cooperative assembly, and computer vision-guided sorting. Includes integrated 6-axis force-torque sensor at the wrist and ROS 2 MoveIt 2 motion planning pipeline.",
    specs: [
      { label: "Degrees of Freedom", val: "7-DOF Harmonic Drive" },
      { label: "Payload Capacity", val: "3.2 kg at Max Reach" },
      { label: "Repeatability", val: "±0.08 mm Sub-millimeter" },
      { label: "Motion Planner", val: "ROS 2 MoveIt 2 + OMPL" },
    ],
    pills: ["MoveIt 2", "Harmonic Drive", "Force-Torque", "Inverse Kinematics", "OpenCV"],
    githubUrl: "https://github.com",
    docsUrl: "/apply",
    images: [
      "https://images.unsplash.com/photo-1531746790731-6c087fecd65a?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1517077304055-6e89abbf09b0?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=1200&q=80",
    ],
  },
  {
    id: "zephyr-race",
    indexNum: "06",
    title: "Zephyr Autonomous Racer",
    subtitle: "HIGH-SPEED ACKERMANN AUTONOMY",
    division: "AUTONOMOUS RACING & CONTROL",
    description:
      "A 1:8 scale electric racer engineered for high-speed track navigation up to 45 km/h. Features Model Predictive Control (MPC) trajectory tracking, dual solid-state LiDAR, high-refresh optical flow, and an active carbon aero diffuser.",
    specs: [
      { label: "Top Velocity", val: "45 km/h Track Speed" },
      { label: "Controller", val: "Nonlinear MPC @ 100Hz" },
      { label: "Sensors", val: "Dual Solid-State LiDAR" },
      { label: "Telemetry", val: "5.8GHz Low-Latency FPV" },
    ],
    pills: ["MPC Control", "ROS 2 Galactic", "Solid-State LiDAR", "Ackermann", "C++20"],
    githubUrl: "https://github.com",
    docsUrl: "/apply",
    images: [
      "https://images.unsplash.com/photo-1563720223185-11003d516935?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1511919884226-fd3cad34687c?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80",
    ],
  },
  {
    id: "sand-rover-v3-mk2",
    indexNum: "07",
    title: "ASIMOV Sand-Rover Mark II",
    subtitle: "EXPEDITION PLANETARY EXPLORER (DUPLICATE #1)",
    division: "PERCEPTION & MOBILITY",
    description:
      "A duplicate test unit of the high-mobility planetary exploration rover designed for rugged terrain. Features 6-wheel brushless hub drives, articulated rocker-bogie suspension, stereo vision depth cameras, and real-time point-cloud terrain mapping.",
    specs: [
      { label: "Architecture", val: "Rocker-Bogie 6WD" },
      { label: "Avionics Core", val: "STM32F4 + FreeRTOS" },
      { label: "Navigation", val: "3D LiDAR SLAM" },
      { label: "Telemetry", val: "2.4GHz ROS2 WebSocket" },
    ],
    pills: ["ROS 2", "STM32", "LiDAR SLAM", "CAN Bus", "SolidWorks"],
    githubUrl: "https://github.com",
    docsUrl: "/apply",
    images: [
      "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1581092335397-9583fe92d232?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1508739773434-c26b3d09e071?auto=format&fit=crop&w=1200&q=80",
    ],
  },
  {
    id: "aero-swarm-b",
    indexNum: "08",
    title: "Aero-Swarm Tactical Drone B",
    subtitle: "GPS-DENIED SQUADRON UNIT (DUPLICATE #2)",
    division: "AERO & SPATIAL PERCEPTION",
    description:
      "A duplicate test unit of the carbon-fiber autonomous quadcopter engineered for indoor corridor navigation and GPS-denied environments. Features custom motor ESCs, edge YOLOv8 obstacle avoidance, and optical flow odometry.",
    specs: [
      { label: "Airframe", val: "3K Carbon Fiber Monocoque" },
      { label: "Flight Controller", val: "PX4 Autopilot + Pixhawk" },
      { label: "Edge AI", val: "NVIDIA Jetson Orin Nano" },
      { label: "Flight Time", val: "28 Mins Hover Stable" },
    ],
    pills: ["PX4", "NVIDIA Jetson", "YOLOv8", "Optical Flow", "FreeRTOS"],
    githubUrl: "https://github.com",
    docsUrl: "/apply",
    images: [
      "https://images.unsplash.com/photo-1527977966376-1c8408f9f108?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1508614589041-895b88991e3e?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1473968512647-3e447244af8f?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1506947411487-a56738267384?auto=format&fit=crop&w=1200&q=80",
    ],
  },
  {
    id: "titan-quadruped-v2",
    indexNum: "09",
    title: "Titan-X Quadruped Heavy",
    subtitle: "BIOMIMETIC CARRIER (DUPLICATE #3)",
    division: "DYNAMICS & LOCOMOTION",
    description:
      "A duplicate test unit of the 12-degree-of-freedom quadrupedal platform designed for dynamic traverse over obstacles and stair climbing. Utilizes custom quasi-direct drive BLDC actuators and MIT Cheetah-inspired MPC balance control.",
    specs: [
      { label: "Actuation", val: "12x Custom QDD Actuators" },
      { label: "Locomotion", val: "Convex MPC + Whole-Body Control" },
      { label: "Payload", val: "8.5 kg Continuous Load" },
      { label: "Battery", val: "24V 10Ah Li-Ion Custom Pack" },
    ],
    pills: ["Convex MPC", "QDD Actuators", "Kinematics", "CAN-FD", "Gazebo Sim"],
    githubUrl: "https://github.com",
    docsUrl: "/apply",
    images: [
      "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1516110833967-0b5716ca1387?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1535378917042-10a22c95931a?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1507146426996-ef05306b995a?auto=format&fit=crop&w=1200&q=80",
    ],
  },
  {
    id: "hydra-submersible-abyss",
    indexNum: "10",
    title: "Hydra-6 Abyssal Submersible",
    subtitle: "DEEP-SEA ACOUSTIC SURVEYOR (DUPLICATE #4)",
    division: "AQUATIC & SENSOR SYSTEMS",
    description:
      "A duplicate test unit of the autonomous underwater vehicle (AUV) engineered for sub-surface bathymetry and acoustic telemetry. Driven by a 6-thruster vector array with active depth PID holding and forward imaging sonar.",
    specs: [
      { label: "Depth Rating", val: "40 Meters Hydrostatic" },
      { label: "Propulsion", val: "6-Thruster Vector Matrix" },
      { label: "Perception", val: "Acoustic Sonar + Depth Sensor" },
      { label: "Enclosure", val: "Hard-Anodized Aluminum 6061" },
    ],
    pills: ["AUV", "Vector Thrusters", "Acoustic Sonar", "PID Depth", "Waterproof CAN"],
    githubUrl: "https://github.com",
    docsUrl: "/apply",
    images: [
      "https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1508739773434-c26b3d09e071?auto=format&fit=crop&w=1200&q=80",
    ],
  },
  {
    id: "sentinel-arm-beta",
    indexNum: "11",
    title: "Sentinel Collaborative Robo-Arm Beta",
    subtitle: "DUAL-ARM MANIPULATOR STATION (DUPLICATE #5)",
    division: "MANIPULATION & MECHATRONICS",
    description:
      "A duplicate test unit of the 7-DOF harmonic-drive robotic arm created for precision cooperative assembly, force-feedback handling, and ROS 2 MoveIt 2 motion planning pipeline.",
    specs: [
      { label: "Degrees of Freedom", val: "7-DOF Harmonic Drive" },
      { label: "Payload Capacity", val: "3.2 kg at Max Reach" },
      { label: "Repeatability", val: "±0.08 mm Sub-millimeter" },
      { label: "Motion Planner", val: "ROS 2 MoveIt 2 + OMPL" },
    ],
    pills: ["MoveIt 2", "Harmonic Drive", "Force-Torque", "Inverse Kinematics", "OpenCV"],
    githubUrl: "https://github.com",
    docsUrl: "/apply",
    images: [
      "https://images.unsplash.com/photo-1531746790731-6c087fecd65a?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1517077304055-6e89abbf09b0?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=1200&q=80",
    ],
  },
];

export default function Project() {
  const [projectsList, setProjectsList] = useState(DEFAULT_PROJECTS);
  const [activeProjectIdx, setActiveProjectIdx] = useState(0);
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);
  const [isHoveringFrame, setIsHoveringFrame] = useState(false);
  const [autoProgress, setAutoProgress] = useState(0);
  const [isDesktop, setIsDesktop] = useState(
    typeof window !== "undefined" ? window.innerWidth >= 1024 : true
  );

  const containerRef = useRef(null);
  const frameRef = useRef(null);
  const isHoveringFrameRef = useRef(false);
  const lastProjectScrollTimeRef = useRef(0);
  const lastPhotoScrollTimeRef = useRef(0);

  // Sync ref with state
  useEffect(() => {
    isHoveringFrameRef.current = isHoveringFrame;
  }, [isHoveringFrame]);

  // Window resize listener for responsive glide mechanics
  useEffect(() => {
    const handleResize = () => {
      setIsDesktop(window.innerWidth >= 1024);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Load from Firestore if present, else fallback gracefully
  useEffect(() => {
    getActiveProjects()
      .then((data) => {
        if (data && data.length > 0) {
          const merged = data.map((p, i) => {
            const fallback = DEFAULT_PROJECTS[i % DEFAULT_PROJECTS.length];
            return {
              ...fallback,
              ...p,
              indexNum: String(i + 1).padStart(2, "0"),
              images:
                p.images && p.images.length > 0
                  ? p.images
                  : p.imageUrl
                  ? [p.imageUrl, ...fallback.images.slice(1)]
                  : fallback.images,
            };
          });
          // Preserve all 11 test projects (including the 5 duplicates requested by user)
          const fullList =
            merged.length >= DEFAULT_PROJECTS.length
              ? merged
              : [
                  ...merged,
                  ...DEFAULT_PROJECTS.slice(merged.length).map((dp, idx) => ({
                    ...dp,
                    indexNum: String(merged.length + idx + 1).padStart(2, "0"),
                  })),
                ];
          setProjectsList(fullList);
        }
      })
      .catch((err) => {
        console.warn("Using fallback ANARC project catalog:", err);
      });
  }, []);

  const totalProjects = projectsList.length;
  const currentProject = projectsList[activeProjectIdx % totalProjects] || DEFAULT_PROJECTS[0];
  const totalPhotos = (currentProject.images && currentProject.images.length) || 1;

  // Reset photo index when switching projects
  useEffect(() => {
    setActivePhotoIdx(0);
    setAutoProgress(0);
  }, [activeProjectIdx]);

  // ── Auto-Slide Photos Every 3.5 Seconds (pauses on hover) ──
  useEffect(() => {
    if (isHoveringFrame || totalPhotos <= 1) return;

    const DURATION = 3500;
    const TICK = 50;
    const step = (TICK / DURATION) * 100;

    const interval = setInterval(() => {
      setAutoProgress((prev) => {
        if (prev >= 100) {
          setActivePhotoIdx((curr) => (curr + 1) % totalPhotos);
          return 0;
        }
        return prev + step;
      });
    }, TICK);

    return () => clearInterval(interval);
  }, [isHoveringFrame, totalPhotos, activePhotoIdx]);

  // ── Project Navigation Actions ──
  const handleNextProject = useCallback(() => {
    setActiveProjectIdx((prev) => (prev + 1) % totalProjects);
  }, [totalProjects]);

  const handlePrevProject = useCallback(() => {
    setActiveProjectIdx((prev) => (prev - 1 + totalProjects) % totalProjects);
  }, [totalProjects]);

  // ── Photo Navigation Actions ──
  const handleNextPhoto = useCallback(() => {
    setActivePhotoIdx((prev) => (prev + 1) % totalPhotos);
    setAutoProgress(0);
  }, [totalPhotos]);

  const handlePrevPhoto = useCallback(() => {
    setActivePhotoIdx((prev) => (prev - 1 + totalPhotos) % totalPhotos);
    setAutoProgress(0);
  }, [totalPhotos]);

  // ── Wheel Event Isolation with Smooth Pacing ──
  // 1. Mouse ON Frame: wheel scrolls photos inside the frame
  // 2. Mouse OUTSIDE Frame: wheel smoothly glides projects (Left down / Right up)
  useEffect(() => {
    const frameEl = frameRef.current;
    if (!frameEl) return;

    const onFrameWheel = (e) => {
      e.preventDefault();
      e.stopPropagation();

      const now = Date.now();
      if (now - lastPhotoScrollTimeRef.current < 220) return;
      lastPhotoScrollTimeRef.current = now;

      const delta = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      if (delta > 0) {
        handleNextPhoto();
      } else if (delta < 0) {
        handlePrevPhoto();
      }
    };

    frameEl.addEventListener("wheel", onFrameWheel, { passive: false });
    return () => frameEl.removeEventListener("wheel", onFrameWheel);
  }, [handleNextPhoto, handlePrevPhoto]);

  useEffect(() => {
    const containerEl = containerRef.current;
    if (!containerEl) return;

    const onPageWheel = (e) => {
      // If cursor is inside the photos frame, frame listener intercepts it
      if (isHoveringFrameRef.current) return;

      e.preventDefault();

      // Filter out accidental micro trackpad twitches
      const delta = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      if (Math.abs(delta) < 18) return;

      // Lock duration matches the 750ms glide transition for buttery smooth flow
      const now = Date.now();
      if (now - lastProjectScrollTimeRef.current < 650) return;
      lastProjectScrollTimeRef.current = now;

      if (delta > 0) {
        handleNextProject();
      } else if (delta < 0) {
        handlePrevProject();
      }
    };

    containerEl.addEventListener("wheel", onPageWheel, { passive: false });
    return () => containerEl.removeEventListener("wheel", onPageWheel);
  }, [handleNextProject, handlePrevProject]);

  // Keyboard navigation support
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        handleNextProject();
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        handlePrevProject();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        handleNextPhoto();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        handlePrevPhoto();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleNextProject, handlePrevProject, handleNextPhoto, handlePrevPhoto]);

  // ── Touch Swipe Support on Mobile (Swipe to navigate projects or photos) ──
  const touchStartXRef = useRef(null);
  const touchStartYRef = useRef(null);

  const handleStageTouchStart = (e) => {
    touchStartXRef.current = e.touches[0].clientX;
    touchStartYRef.current = e.touches[0].clientY;
  };

  const handleStageTouchEnd = (e) => {
    if (touchStartXRef.current === null || touchStartYRef.current === null) return;
    const deltaX = e.changedTouches[0].clientX - touchStartXRef.current;
    const deltaY = e.changedTouches[0].clientY - touchStartYRef.current;

    // Check if horizontal swipe is dominant (> 45px) and not vertical scroll
    if (Math.abs(deltaX) > 45 && Math.abs(deltaX) > Math.abs(deltaY) * 1.4) {
      if (deltaX < 0) {
        handleNextProject();
      } else {
        handlePrevProject();
      }
    }
    touchStartXRef.current = null;
    touchStartYRef.current = null;
  };

  const photoTouchStartXRef = useRef(null);
  const photoTouchStartYRef = useRef(null);

  const handlePhotoTouchStart = (e) => {
    e.stopPropagation();
    photoTouchStartXRef.current = e.touches[0].clientX;
    photoTouchStartYRef.current = e.touches[0].clientY;
  };

  const handlePhotoTouchEnd = (e) => {
    e.stopPropagation();
    if (photoTouchStartXRef.current === null || photoTouchStartYRef.current === null) return;
    const deltaX = e.changedTouches[0].clientX - photoTouchStartXRef.current;
    const deltaY = e.changedTouches[0].clientY - photoTouchStartYRef.current;

    if (Math.abs(deltaX) > 35 && Math.abs(deltaX) > Math.abs(deltaY) * 1.3) {
      if (deltaX < 0) {
        handleNextPhoto();
      } else {
        handlePrevPhoto();
      }
    }
    photoTouchStartXRef.current = null;
    photoTouchStartYRef.current = null;
  };

  // ── Alternating Sides: Even = Desc Left, Frame Right; Odd = Frame Left, Desc Right ──
  const isEvenProject = activeProjectIdx % 2 === 0;

  // Geometry parameters for the twin semicircles
  const angleStep = 13.5; // Degrees between items along the arc
  const arcRadius = 450; // Radius of curvature
  const apexReach = 190; // Pixels reaching into the screen at angle 0°

  return (
    <section
      ref={containerRef}
      className="relative w-full min-h-[92dvh] sm:min-h-screen bg-transparent text-[#e9eef2] font-['Sora',ui-sans-serif,sans-serif] overflow-hidden select-none flex flex-col justify-between pt-16 sm:pt-20 pb-4 sm:pb-6 px-3 sm:px-6 lg:px-8"
    >
      {/* ── Keyframe Animations for Silky-Smooth Content Blooming & Moving Dotted Arcs ── */}
      <style>{`
        @keyframes anarcProjectFadeIn {
          0% {
            opacity: 0.2;
            transform: translateY(12px) scale(0.985);
            filter: blur(4px);
          }
          100% {
            opacity: 1;
            transform: translateY(0) scale(1);
            filter: blur(0px);
          }
        }
        .animate-anarc-fade-in {
          animation: anarcProjectFadeIn 650ms cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }

        @keyframes streamLeftArcDown {
          0% {
            stroke-dashoffset: 0;
          }
          100% {
            stroke-dashoffset: -320;
          }
        }
        @keyframes streamRightArcUp {
          0% {
            stroke-dashoffset: 0;
          }
          100% {
            stroke-dashoffset: 320;
          }
        }
        .animate-arc-left-stream {
          animation: streamLeftArcDown 5s linear infinite;
        }
        .animate-arc-right-stream {
          animation: streamRightArcUp 5s linear infinite;
        }
      `}</style>

      {/* ── Atmospheric Radial Lights Accent ── */}

      {/* Atmospheric glow cones matching reference palette: Coral-Orange & Cyan */}
      <div className="absolute top-1/2 left-0 -translate-y-1/2 w-[550px] h-[550px] bg-gradient-to-r from-[#D4AF37]/12 via-[#C0C0C0]/8 to-transparent rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute top-1/2 right-0 -translate-y-1/2 w-[550px] h-[550px] bg-gradient-to-l from-[#C0C0C0]/12 via-[#A8A8A8]/6 to-transparent rounded-full blur-[140px] pointer-events-none" />

      {/* ─────────────────────────────────────────────────────────────
          1. TOP HEADER / PROJECT CONTROLLER PILL (PHONE VIEW ONLY)
      ───────────────────────────────────────────────────────────── */}
      <div className="block lg:hidden relative z-30 w-full max-w-lg mx-auto px-1 mb-4">
        {/* Sleek Tactile Capsule Switcher (< PREV | PROJECT 01 / 11 | NEXT >) */}
        <div className="flex items-center justify-between gap-2 p-1.5 rounded-full bg-[#0c0c0c]/85 border border-white/15 backdrop-blur-xl shadow-lg">
          <button
            type="button"
            onClick={handlePrevProject}
            className="flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white/[0.06] active:bg-[#D4AF37]/25 border border-white/10 text-xs font-mono text-[#C0C0C0] active:text-[#D4AF37] transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span className="font-semibold tracking-wider">PREV</span>
          </button>
          
          <div className="font-mono text-xs text-[#C0C0C0] font-semibold tracking-wider flex items-center gap-2 px-2">
            <span className="text-[#6b7c8a]">PROJECT</span>
            <span className="text-[#D4AF37] text-sm font-bold drop-shadow-[0_0_8px_rgba(212,175,55,0.6)]">
              {String(activeProjectIdx + 1).padStart(2, "0")}
            </span>
            <span className="text-[#6b7c8a]">/</span>
            <span className="text-[#C0C0C0]">{String(totalProjects).padStart(2, "0")}</span>
          </div>

          <button
            type="button"
            onClick={handleNextProject}
            className="flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white/[0.06] active:bg-[#D4AF37]/25 border border-white/10 text-xs font-mono text-[#C0C0C0] active:text-[#D4AF37] transition-colors cursor-pointer"
          >
            <span className="font-semibold tracking-wider">NEXT</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Quick project pill selector ribbon (Mobile Only) */}
        <div className="flex items-center gap-1.5 overflow-x-auto py-2 px-1 mt-2 scrollbar-none">
          {projectsList.map((p, idx) => (
            <button
              key={`mob-ribbon-${p.id}`}
              type="button"
              onClick={() => setActiveProjectIdx(idx)}
              className={`shrink-0 flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-mono transition-all cursor-pointer ${
                idx === activeProjectIdx
                  ? "bg-[#D4AF37]/15 text-[#D4AF37] border border-[#D4AF37]/50 font-bold shadow-[0_0_10px_rgba(212,175,55,0.25)]"
                  : "bg-white/[0.02] text-[#8a9aa6] border border-white/5 active:border-white/20"
              }`}
            >
              <span className="opacity-70">{p.indexNum}</span>
              <span className="truncate max-w-[110px]">{p.title}</span>
            </button>
          ))}
        </div>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          2. THE MAIN DUAL SEMICIRCLES STAGE
          - Left semicircle curves like ) on the left (scrolls DOWN smoothly)
          - Right semicircle curves like ( on the right (scrolls UP smoothly)
          - Center stage smoothly glides horizontally between left and right
      ───────────────────────────────────────────────────────────── */}
      <div className="relative z-20 flex-1 w-full max-w-[1400px] mx-auto my-auto flex items-center justify-between min-h-[460px] sm:min-h-[520px]">

        {/* ── VISUAL ARC GUIDE LINES (Left & Right Glowing Arcs - Moving Semicircles) ── */}
        <div className="hidden lg:block absolute left-0 top-1/2 -translate-y-1/2 w-[260px] h-[640px] pointer-events-none z-10">
          <svg className="w-full h-full overflow-visible opacity-55" viewBox="0 0 260 640">
            <path
              d="M 20 20 Q 240 320 20 620"
              fill="none"
              stroke="#D4AF37"
              strokeWidth="1.8"
              strokeDasharray="6 10"
              className="animate-arc-left-stream"
            />
            {/* Apex crosshair */}
            <circle cx="215" cy="320" r="4" fill="#D4AF37" className="animate-pulse" />
            <circle cx="215" cy="320" r="9" fill="none" stroke="#D4AF37" strokeWidth="1" opacity="0.6" />
          </svg>
        </div>

        <div className="hidden lg:block absolute right-0 top-1/2 -translate-y-1/2 w-[260px] h-[640px] pointer-events-none z-10">
          <svg className="w-full h-full overflow-visible opacity-55" viewBox="0 0 260 640">
            <path
              d="M 240 20 Q 20 320 240 620"
              fill="none"
              stroke="#C0C0C0"
              strokeWidth="1.8"
              strokeDasharray="6 10"
              className="animate-arc-right-stream"
            />
            {/* Apex crosshair */}
            <circle cx="45" cy="320" r="4" fill="#D4AF37" className="animate-pulse" />
            <circle cx="45" cy="320" r="9" fill="none" stroke="#C0C0C0" strokeWidth="1" opacity="0.6" />
          </svg>
        </div>

        {/* ── LEFT SEMICIRCLE WHEEL (Curves along left arc, scrolls DOWN with silky transform glide) ── */}
        <div className="hidden lg:block absolute left-0 top-1/2 -translate-y-1/2 pointer-events-none w-[280px] h-[600px] z-20">
          {projectsList.map((p, idx) => {
            // Normalized circular difference
            let diff = (idx - activeProjectIdx) % totalProjects;
            if (diff < -totalProjects / 2) diff += totalProjects;
            if (diff > totalProjects / 2) diff -= totalProjects;

            const isCenter = diff === 0;
            // Left circle scrolls DOWN when activeProjectIdx increases:
            const angleDeg = -diff * angleStep;
            const angleRad = (angleDeg * Math.PI) / 180;

            const x = apexReach - arcRadius * (1 - Math.cos(angleRad));
            const y = arcRadius * Math.sin(angleRad);

            const absDiff = Math.abs(diff);
            const isVisible = absDiff <= 4.2;
            const opacity = isVisible ? (isCenter ? 1 : Math.max(0.12, 0.85 - absDiff * 0.18)) : 0;
            const scale = isCenter ? 1.08 : Math.max(0.75, 1 - absDiff * 0.06);

            return (
              <div
                key={`left-arc-proj-${p.id}`}
                onClick={() => setActiveProjectIdx(idx)}
                className="absolute left-0 top-1/2 -translate-y-1/2 cursor-pointer font-mono"
                style={{
                  transform: `translate3d(${x}px, ${y}px, 0) rotate(${angleDeg}deg) scale(${scale})`,
                  transformOrigin: "left center",
                  transition:
                    "transform 750ms cubic-bezier(0.16, 1, 0.3, 1), opacity 750ms cubic-bezier(0.16, 1, 0.3, 1)",
                  opacity,
                  pointerEvents: isVisible ? "auto" : "none",
                }}
              >
                <div
                  className={`flex items-center gap-2 px-2 py-0.5 rounded transition-colors ${
                    isCenter
                      ? "text-[#D4AF37] font-extrabold drop-shadow-[0_0_12px_rgba(212,175,55,0.9)] bg-black/40 border border-[#D4AF37]/40"
                      : "text-[#E6C665]/80 hover:text-[#D4AF37]"
                  }`}
                >
                  <span className="text-[10px] tracking-widest text-[#D4AF37]/70">
                    {p.indexNum}
                  </span>
                  <span className="text-[11px] uppercase tracking-[0.18em] font-bold truncate max-w-[150px]">
                    {p.title}
                  </span>
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      isCenter ? "bg-[#D4AF37] animate-pulse" : "bg-current opacity-60"
                    }`}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* ── RIGHT SEMICIRCLE WHEEL (Curves along right arc, scrolls UP with silky transform glide) ── */}
        <div className="hidden lg:block absolute right-0 top-1/2 -translate-y-1/2 pointer-events-none w-[280px] h-[600px] z-20">
          {projectsList.map((p, idx) => {
            let diff = (idx - activeProjectIdx) % totalProjects;
            if (diff < -totalProjects / 2) diff += totalProjects;
            if (diff > totalProjects / 2) diff -= totalProjects;

            const isCenter = diff === 0;
            // Right circle scrolls UP when activeProjectIdx increases:
            const angleDeg = diff * angleStep;
            const angleRad = (angleDeg * Math.PI) / 180;

            const x = apexReach - arcRadius * (1 - Math.cos(angleRad));
            const y = arcRadius * Math.sin(angleRad);

            const absDiff = Math.abs(diff);
            const isVisible = absDiff <= 4.2;
            const opacity = isVisible ? (isCenter ? 1 : Math.max(0.12, 0.85 - absDiff * 0.18)) : 0;
            const scale = isCenter ? 1.08 : Math.max(0.75, 1 - absDiff * 0.06);

            return (
              <div
                key={`right-arc-proj-${p.id}`}
                onClick={() => setActiveProjectIdx(idx)}
                className="absolute right-0 top-1/2 -translate-y-1/2 cursor-pointer font-mono flex items-center justify-end"
                style={{
                  transform: `translate3d(-${x}px, ${y}px, 0) rotate(${-angleDeg}deg) scale(${scale})`,
                  transformOrigin: "right center",
                  transition:
                    "transform 750ms cubic-bezier(0.16, 1, 0.3, 1), opacity 750ms cubic-bezier(0.16, 1, 0.3, 1)",
                  opacity,
                  pointerEvents: isVisible ? "auto" : "none",
                }}
              >
                <div
                  className={`flex items-center gap-2 px-2 py-0.5 rounded transition-colors ${
                    isCenter
                      ? "text-[#C0C0C0] font-extrabold drop-shadow-[0_0_12px_rgba(192,192,192,0.9)] bg-black/40 border border-[#C0C0C0]/40"
                      : "text-[#C0C0C0]/80 hover:text-[#C0C0C0]"
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      isCenter ? "bg-[#C0C0C0] animate-pulse" : "bg-current opacity-60"
                    }`}
                  />
                  <span className="text-[11px] uppercase tracking-[0.18em] font-bold truncate max-w-[150px]">
                    {p.title}
                  </span>
                  <span className="text-[10px] tracking-widest text-[#C0C0C0]/70">
                    {p.indexNum}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* ─────────────────────────────────────────────────────────────
            3. CENTER CONTENT STAGE (DESCRIPTION & RECTANGULAR PHOTOS FRAME)
            Smooth Physical Glide Mechanics:
            - When moving between projects, Card A & Card B smoothly glide across
              the screen to swap sides (750ms cubic-bezier glide!)
            - Outgoing/incoming text and photos smoothly bloom with blur & fade
        ───────────────────────────────────────────────────────────── */}
        <div className="relative z-30 w-full max-w-5xl mx-auto px-2 sm:px-6 lg:px-12 grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8 items-center">

          {/* ── CARD A: PROJECT DESCRIPTION ── */}
          <div
            className="w-full order-2 lg:order-none"
            style={{
              transform: isDesktop
                ? isEvenProject
                  ? "translate3d(0, 0, 0)"
                  : "translate3d(calc(100% + 2rem), 0, 0)"
                : "none",
              transition: "transform 750ms cubic-bezier(0.16, 1, 0.3, 1)",
              zIndex: isEvenProject ? 20 : 10,
            }}
          >
            <div
              onTouchStart={handleStageTouchStart}
              onTouchEnd={handleStageTouchEnd}
              className="relative rounded-3xl border border-white/10 bg-[rgba(8,8,8,0.9)] backdrop-blur-2xl p-6 sm:p-7 lg:p-8 shadow-[0_25px_70px_rgba(0,0,0,0.85)] flex flex-col justify-between overflow-hidden"
            >
              
              {/* Corner CAD drafting brackets */}
              <div className="absolute top-3 left-3 w-3.5 h-3.5 border-t-2 border-l-2 border-[#C0C0C0]/60 pointer-events-none" />
              <div className="absolute top-3 right-3 w-3.5 h-3.5 border-t-2 border-r-2 border-[#C0C0C0]/60 pointer-events-none" />
              <div className="absolute bottom-3 left-3 w-3.5 h-3.5 border-b-2 border-l-2 border-[#C0C0C0]/60 pointer-events-none" />
              <div className="absolute bottom-3 right-3 w-3.5 h-3.5 border-b-2 border-r-2 border-[#C0C0C0]/60 pointer-events-none" />

              {/* Inner Content with Silky Smooth Blooming Animation */}
              <div key={`desc-content-${currentProject.id}`} className="animate-anarc-fade-in flex flex-col">
                
                {/* Eyebrow & Focus Indicator */}
                <div className="flex items-center justify-between gap-3 mb-3">
                  <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-[#C0C0C0]/10 border border-[#C0C0C0]/30 text-[10px] font-mono text-[#C0C0C0] font-bold tracking-widest uppercase">
                    <span>{currentProject.indexNum}</span>
                    <span>//</span>
                    <span>{currentProject.division}</span>
                  </div>

                  {/* Desktop Only Focus Indicator */}
                  <span className="hidden lg:inline-flex font-mono text-[9px] text-[#D4AF37] font-bold tracking-widest uppercase bg-[#D4AF37]/10 border border-[#D4AF37]/25 px-2 py-0.5 rounded">
                    {isEvenProject ? "LEFT FOCUS" : "RIGHT FOCUS"}
                  </span>
                </div>

                {/* Project Title */}
                <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white mb-1.5 leading-tight">
                  {currentProject.title}
                </h2>
                <span className="font-mono text-[10px] sm:text-[11px] text-[#E6C665] font-semibold tracking-widest uppercase mb-4 block">
                  {currentProject.subtitle}
                </span>

                {/* Description Body */}
                <p className="text-xs sm:text-sm text-[#9eb2be] leading-relaxed mb-5">
                  {currentProject.description}
                </p>

                {/* Hardware & Avionics Specs Grid */}
                <div className="grid grid-cols-2 gap-2 mb-5">
                  {currentProject.specs.map((s, i) => (
                    <div
                      key={i}
                      className="p-2 sm:p-2.5 rounded-xl bg-white/[0.025] border border-white/5 font-mono"
                    >
                      <span className="block text-[9px] text-[#6b7c8a] uppercase tracking-wider">
                        {s.label}
                      </span>
                      <span className="text-[11px] sm:text-xs text-[#e0e8ed] font-medium leading-snug break-words block">
                        {s.val}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Tech Tags & Actions */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-white/10">
                  <div className="flex flex-wrap gap-1.5">
                    {currentProject.pills.slice(0, 4).map((pill) => (
                      <span
                        key={pill}
                        className="px-2 py-0.5 rounded text-[9px] font-mono text-[#C0C0C0] bg-white/[0.04] border border-white/10"
                      >
                        {pill}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center gap-2">
                    {currentProject.githubUrl && (
                      <a
                        href={currentProject.githubUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="p-2 rounded-xl bg-black/40 border border-white/10 hover:border-[#C0C0C0]/50 text-[#C0C0C0] hover:text-[#C0C0C0] transition-colors"
                        title="View GitHub Repository"
                      >
                        <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                          <path
                            fillRule="evenodd"
                            clipRule="evenodd"
                            d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
                          />
                        </svg>
                      </a>
                    )}
                    <a
                      href={currentProject.docsUrl}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#C0C0C0]/15 hover:bg-[#C0C0C0]/25 border border-[#C0C0C0]/50 text-[#C0C0C0] text-xs font-semibold font-mono tracking-wider transition-all shadow-[0_0_15px_rgba(192,192,192,0.2)]"
                    >
                      <span>EXPLORE SPECS</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>

                {/* Mobile-Only Bottom Quick Project Controls (Thumb-friendly navigation) */}
                <div className="block lg:hidden mt-4 pt-3 border-t border-white/10">
                  <div className="flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={handlePrevProject}
                      className="flex-1 flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-white/[0.04] border border-white/10 active:bg-white/[0.1] text-xs font-mono text-[#8a9aa6] active:text-white transition-colors cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      <span>PREV PROJECT</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleNextProject}
                      className="flex-1 flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-[#D4AF37]/15 border border-[#D4AF37]/40 active:bg-[#D4AF37]/25 text-xs font-mono text-[#D4AF37] font-semibold transition-colors shadow-[0_0_12px_rgba(212,175,55,0.2)] cursor-pointer"
                    >
                      <span>NEXT PROJECT</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

              </div>

            </div>
          </div>

          {/* ── CARD B: RECTANGULAR PHOTOS FRAME (WITH 2 ARROWS & AUTO SCROLL) ── */}
          <div
            className="w-full order-1 lg:order-none"
            style={{
              transform: isDesktop
                ? isEvenProject
                  ? "translate3d(0, 0, 0)"
                  : "translate3d(calc(-100% - 2rem), 0, 0)"
                : "none",
              transition: "transform 750ms cubic-bezier(0.16, 1, 0.3, 1)",
              zIndex: isEvenProject ? 10 : 20,
            }}
          >
            <div
              ref={frameRef}
              onTouchStart={handlePhotoTouchStart}
              onTouchEnd={handlePhotoTouchEnd}
              onMouseEnter={() => setIsHoveringFrame(true)}
              onMouseLeave={() => setIsHoveringFrame(false)}
              className="relative w-full aspect-[16/10] sm:aspect-[16/11] lg:aspect-[4/3] rounded-3xl overflow-hidden border-2 border-[rgba(192,192,192,0.5)] shadow-[0_25px_80px_rgba(0,0,0,0.9),0_0_50px_rgba(192,192,192,0.2)] bg-[rgba(8,8,8,0.95)] flex items-center justify-center group"
            >
              {/* Corner CAD drafting brackets */}
              <div className="absolute top-3 left-3 w-4 h-4 border-t-2 border-l-2 border-[#C0C0C0] z-30 pointer-events-none" />
              <div className="absolute top-3 right-3 w-4 h-4 border-t-2 border-r-2 border-[#C0C0C0] z-30 pointer-events-none" />
              <div className="absolute bottom-3 left-3 w-4 h-4 border-b-2 border-l-2 border-[#C0C0C0] z-30 pointer-events-none" />
              <div className="absolute bottom-3 right-3 w-4 h-4 border-b-2 border-r-2 border-[#C0C0C0] z-30 pointer-events-none" />

              {/* Photo Slides with Cross-Fade */}
              {currentProject.images.map((imgUrl, imgIdx) => (
                <div
                  key={`${currentProject.id}-img-${imgIdx}`}
                  className={`absolute inset-0 transition-all duration-700 ease-out ${
                    imgIdx === activePhotoIdx
                      ? "opacity-100 scale-100 pointer-events-auto"
                      : "opacity-0 scale-105 pointer-events-none"
                  }`}
                >
                  <img
                    src={imgUrl}
                    alt={`${currentProject.title} Photo ${imgIdx + 1}`}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                  {/* Subtle Cinematic Vignette */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent pointer-events-none" />
                </div>
              ))}

              {/* ── 2 NAVIGATION ARROWS INSIDE THE RECTANGULAR FRAME ── */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handlePrevPhoto();
                }}
                className="absolute left-3 sm:left-4 z-30 p-2 sm:p-2.5 rounded-full bg-black/70 hover:bg-[#C0C0C0] text-white hover:text-black border border-white/20 hover:border-[#C0C0C0] backdrop-blur-md shadow-[0_4px_20px_rgba(0,0,0,0.5)] transition-all duration-200 cursor-pointer"
                title="Previous photo (or scroll wheel inside frame)"
              >
                <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" />
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleNextPhoto();
                }}
                className="absolute right-3 sm:right-4 z-30 p-2 sm:p-2.5 rounded-full bg-black/70 hover:bg-[#C0C0C0] text-white hover:text-black border border-white/20 hover:border-[#C0C0C0] backdrop-blur-md shadow-[0_4px_20px_rgba(0,0,0,0.5)] transition-all duration-200 cursor-pointer"
                title="Next photo (or scroll wheel inside frame)"
              >
                <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6" />
              </button>

              {/* Top Frame Telemetry Pill + Auto-Scroll Progress */}
              <div className="absolute top-3.5 left-1/2 -translate-x-1/2 z-30 px-3 py-1 rounded-full bg-black/80 backdrop-blur-md border border-white/20 text-[10px] font-mono text-[#C0C0C0] flex items-center gap-2 shadow-lg">
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    isHoveringFrame ? "bg-[#D4AF37]" : "bg-[#C0C0C0] animate-pulse"
                  }`}
                />
                <span>
                  PHOTO {activePhotoIdx + 1} / {totalPhotos} · {isHoveringFrame ? "PAUSED (HOVER)" : "AUTO-SCROLL"}
                </span>
              </div>

              {/* Auto-Scroll Glowing Progress Bar */}
              <div className="absolute top-0 left-0 right-0 h-1 bg-white/10 z-30">
                <div
                  className="h-full bg-gradient-to-r from-[#D4AF37] to-[#C0C0C0] transition-all duration-75"
                  style={{ width: `${autoProgress}%` }}
                />
              </div>

              {/* Bottom Frame Photo Status & Navigation Dots */}
              <div className="absolute bottom-3.5 left-0 right-0 z-30 px-5 flex items-center justify-between pointer-events-none">
                <span className="font-mono text-[9px] text-[#C0C0C0] font-bold tracking-widest uppercase bg-black/70 px-2 py-0.5 rounded backdrop-blur-sm border border-white/10">
                  {currentProject.title}
                </span>

                {/* Photo Pagination Dots */}
                <div className="flex items-center gap-1.5 pointer-events-auto bg-black/50 backdrop-blur-md px-2 py-1 rounded-full border border-white/10">
                  {currentProject.images.map((_, dotIdx) => (
                    <button
                      key={dotIdx}
                      onClick={(e) => {
                        e.stopPropagation();
                        setActivePhotoIdx(dotIdx);
                        setAutoProgress(0);
                      }}
                      className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                        dotIdx === activePhotoIdx
                          ? "w-6 bg-[#C0C0C0] shadow-[0_0_8px_#C0C0C0]"
                          : "w-1.5 bg-white/40 hover:bg-white/80"
                      }`}
                      title={`Go to photo ${dotIdx + 1}`}
                    />
                  ))}
                </div>
              </div>

            </div>
          </div>

        </div>

      </div>

      {/* ─────────────────────────────────────────────────────────────
          3. PAGE END CONTROLLER PILL (DESKTOP ONLY - IN SAME FRAME VIEW)
      ───────────────────────────────────────────────────────────── */}
      <div className="hidden lg:flex relative z-30 items-center justify-center max-w-7xl mx-auto w-full px-2 pt-1 pb-1">
        <div className="inline-flex items-center justify-between gap-6 p-1.5 rounded-full bg-[#0c0c0c]/85 border border-white/15 backdrop-blur-xl shadow-[0_10px_35px_rgba(0,0,0,0.7)]">
          <button
            type="button"
            onClick={handlePrevProject}
            className="flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white/[0.06] hover:bg-white/[0.12] active:bg-[#D4AF37]/25 border border-white/10 hover:border-[#D4AF37]/40 text-xs font-mono text-[#C0C0C0] hover:text-white transition-all cursor-pointer"
            title="Previous project"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span className="font-semibold tracking-wider">PREV</span>
          </button>
          
          <div className="font-mono text-xs text-[#C0C0C0] font-semibold tracking-wider flex items-center gap-2 px-4">
            <span className="text-[#6b7c8a]">PROJECT</span>
            <span className="text-[#D4AF37] text-sm sm:text-base font-bold drop-shadow-[0_0_8px_rgba(212,175,55,0.6)]">
              {String(activeProjectIdx + 1).padStart(2, "0")}
            </span>
            <span className="text-[#6b7c8a]">/</span>
            <span className="text-[#C0C0C0]">{String(totalProjects).padStart(2, "0")}</span>
          </div>

          <button
            type="button"
            onClick={handleNextProject}
            className="flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white/[0.06] hover:bg-white/[0.12] active:bg-[#D4AF37]/25 border border-white/10 hover:border-[#D4AF37]/40 text-xs font-mono text-[#C0C0C0] hover:text-white transition-all cursor-pointer"
            title="Next project"
          >
            <span className="font-semibold tracking-wider">NEXT</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </section>
  );
}
