import React, { useState, useEffect } from "react";
import Cursorgridapp from "./Cursorgridapp.jsx";
import PcbCircuitBackground from "./PcbCircuitBackground.jsx";
import ServoSwarmBackground from "./ServoSwarmBackground.jsx";
import CircuitBoardBackground from "./CircuitBoardBackground.jsx";
import CircuitBackgroundOne from "./CircuitBackgroundOne.jsx";
import { subscribeToSiteSettings } from "../../firebase/dbService";

// List of all background styles available for the website
export const BACKGROUND_OPTIONS = [
  {
    id: "cursor-grid",
    name: "Neon Cursor Grid",
    description: "Interactive silver grid that dynamically energizes, brightens, and ripples with mouse movement.",
    badge: "DEFAULT / FAST",
    component: Cursorgridapp,
  },
  {
    id: "pcb-circuit",
    name: "PCB Motherboard & Spark Traces",
    description: "Detailed dark motherboard with interactive traces, microchips, vias, and traveling spark pulses.",
    badge: "CYBERPUNK",
    component: PcbCircuitBackground,
  },
  {
    id: "servo-swarm",
    name: "Kinematic Servo Swarm",
    description: "Interactive field of robotic dual-link arms and sensor turrets that physically swivel to track your cursor.",
    badge: "ROBOTICS",
    component: ServoSwarmBackground,
  },
  {
    id: "circuit-board",
    name: "Silver & Gold Circuit Board",
    description: "Dual-color continuity probe traces with glowing node junctions and standby current pulses.",
    badge: "HIGH TECH",
    component: CircuitBoardBackground,
  },
  {
    id: "circuit-flow",
    name: "Flowing Electronic Traces",
    description: "Sleek logic traces with responsive signal routing and integrated component pads.",
    badge: "CLEAN TRACES",
    component: CircuitBackgroundOne,
  },
];

const BACKGROUND_MAP = {
  "cursor-grid": Cursorgridapp,
  "pcb-circuit": PcbCircuitBackground,
  "servo-swarm": ServoSwarmBackground,
  "circuit-board": CircuitBoardBackground,
  "circuit-flow": CircuitBackgroundOne,
};

export default function DynamicBackground({ children }) {
  // Read local storage first for instant render, then sync from Firestore
  const [activeBg, setActiveBg] = useState(() => {
    return localStorage.getItem("anarc_active_background") || "cursor-grid";
  });

  useEffect(() => {
    // Listen in real-time to Admin changes in Firestore
    const unsubscribe = subscribeToSiteSettings((settings) => {
      if (settings?.activeBackground && BACKGROUND_MAP[settings.activeBackground]) {
        setActiveBg(settings.activeBackground);
        localStorage.setItem("anarc_active_background", settings.activeBackground);
      }
    });

    return () => unsubscribe && unsubscribe();
  }, []);

  const ActiveComponent = BACKGROUND_MAP[activeBg] || Cursorgridapp;

  return <ActiveComponent>{children}</ActiveComponent>;
}

