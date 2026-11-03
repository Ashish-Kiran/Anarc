import React, { useState, useEffect, useRef } from "react";
import Navbar from "../components/Navbar.jsx";
import Footer from "../components/Footer.jsx";
import { getAllLegacyMilestones } from "../firebase/dbService";
import {
  Sparkles,
  Calendar,
  Users,
  Award,
  Maximize2,
  X,
  ChevronDown,
  Layers,
  Camera,
  Compass,
} from "lucide-react";

// Milestone dataset spanning 2019 to 2026 (human, grounded club yearbook)
const LEGACY_MILESTONES = [
  {
    id: "2025-2026",
    yearRange: "2025 - 26",
    tag: "CURRENT BATCH",
    title: "The Current Crew: Pushing into Autonomy",
    tagline: "Autonomous rovers, ROS2 swarms, and arena testing",
    description:
      "This year's team took our testing outdoors — building an obstacle course on the SAC grounds, tuning LiDAR-based SLAM on rocky terrain, and mentoring the largest intake of junior builders in club history.",
    achievements: [
      "Custom 4WD differential-drive rover with depth vision",
      "Campus open hackathons & hands-on ROS2 bootcamps",
      "Field telemetry & real-time obstacle avoidance trials",
    ],
    membersCount: "50+ Active Members",
    photo:
      "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=80",
    photoCaption: "ANARC 2025-26 Team at the SAC Workshop",
  },
  {
    id: "2024-2025",
    yearRange: "2024 - 25",
    tag: "HARDWARE SPRINT",
    title: "Back on the National Stage",
    tagline: "SIH qualifiers, rover endurance, and custom PCBs",
    description:
      "The year we stopped buying off-the-shelf boards and started designing our own circuits. Between Smart India Hackathon qualifiers and midnight quadcopter tuning on the football field, the lab was never empty.",
    achievements: [
      "Designed and etched custom motor driver PCBs in-house",
      "Quadcopter search & rescue payload delivery test",
      "Trained 100+ first-year students in electronics basics",
    ],
    membersCount: "44 Members",
    photo:
      "https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=1200&q=80",
    photoCaption: "RoboNav Hardware Engineering Cohort 2024-25",
  },
  {
    id: "2023-2024",
    yearRange: "2023 - 24",
    tag: "WORKSHOP UPGRADE",
    title: "Hardware Overhaul & Flight Experiments",
    tagline: "Dual-drive chassis, custom ESCs, and college battle arenas",
    description:
      "We upgraded the tool rack, bought proper power supplies, and tackled higher-payload robotics. From line followers tuned to millimeter accuracy to our first multi-rotor flights, everything accelerated.",
    achievements: [
      "1st Prize in Fast Line-Follower Speed Trials",
      "High-torque 4-axis robotic arm prototype",
      "Hosted the first Inter-College Combat Robotics show on campus",
    ],
    membersCount: "38 Members",
    photo:
      "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=1200&q=80",
    photoCaption: "Flight & Embedded Systems Team 2023-24",
  },
  {
    id: "2022-2023",
    yearRange: "2022 - 23",
    tag: "BACK IN THE LAB",
    title: "Reopening SAC & Rebuilding the Bots",
    tagline: "Dusting off the benches and bringing the sparks back",
    description:
      "After long months of remote classes, walking back into the SAC lab was unforgettable. We spent the first few weeks testing fried components, restocking soldering wire, and building 'Hammerhead' — our 15kg combat bot.",
    achievements: [
      "Built 'Hammerhead' combat bot with hardened steel frame",
      "Packaged take-home Arduino starter kits for new recruits",
      "Tripled workshop attendance across CSE and ECE departments",
    ],
    membersCount: "32 Members",
    photo:
      "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1200&q=80",
    photoCaption: "The SAC Re-Opening Crew 2022-23",
  },
  {
    id: "2021-2022",
    yearRange: "2021 - 22",
    tag: "SIMULATION ERA",
    title: "The Lockdown Batch: Code Over Hardware",
    tagline: "Gazebo simulations, Git commits, and Discord debugging",
    description:
      "Locked out of the physical workshop, we refused to stop. We moved everything to digital twins — modeling differential drive physics in Gazebo, writing custom ROS nodes, and hosting weekly late-night Discord hack sessions.",
    achievements: [
      "Open-sourced an accurate Gazebo rover simulation package",
      "Conducted 10+ virtual ROS masterclasses with screen shares",
      "Drafted complete CAD blueprint archives for future physical builds",
    ],
    membersCount: "26 Members",
    photo:
      "https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&w=1200&q=80",
    photoCaption: "Simulation & Autonomous Code Cohort 2021-22",
  },
  {
    id: "2020-2021",
    yearRange: "2020 - 21",
    tag: "KEEPING THE FLAME",
    title: "Breadboards & Courier Packages",
    tagline: "Couriers across India, home soldering irons, and IoT monitors",
    description:
      "When the campus closed suddenly, seniors shipped sensors, breadboards, and Arduinos directly to junior members' hometowns. We worked on distributed IoT monitors and held online electronics demos to keep the club alive.",
    achievements: [
      "Built smart sanitization and contactless sensor prototypes",
      "Secured state recognition for student covid-response innovation",
      "Organized our first virtual multi-college robotics hackathon",
    ],
    membersCount: "22 Members",
    photo:
      "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1200&q=80",
    photoCaption: "Remote Embedded Systems Cohort 2020-21",
  },
  {
    id: "2019-2020",
    yearRange: "2019 - 20",
    tag: "THE GENESIS",
    title: "Where It All Started",
    tagline: "Two soldering irons, an empty room, and a common obsession",
    description:
      "A handful of students who spent more time tinkering with motors than sleeping decided NIT Agartala needed a real home for robotics. With second-hand tools and self-funded parts, ANARC was officially born.",
    achievements: [
      "Drafted the founding charter and got official club recognition",
      "Built the club's very first line-follower & maze solver bot",
      "Secured dedicated workspace bench in the Student Activity Center",
    ],
    membersCount: "16 Founding Members",
    photo:
      "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1200&q=80",
    photoCaption: "The Founding Pioneer Batch of ANARC 2019-20",
  },
];

export default function Legacy() {
  const [milestones, setMilestones] = useState(LEGACY_MILESTONES);
  const [activeIdx, setActiveIdx] = useState(0);
  const [zoomedPhoto, setZoomedPhoto] = useState(null);
  const rowRefs = useRef([]);

  // Load custom milestones added via Admin Dashboard
  useEffect(() => {
    getAllLegacyMilestones()
      .then((customMilestones) => {
        if (customMilestones && customMilestones.length > 0) {
          const customYearSet = new Set(customMilestones.map((m) => m.yearRange));
          const remainingDefaults = LEGACY_MILESTONES.filter(
            (m) => !customYearSet.has(m.yearRange)
          );
          setMilestones([...customMilestones, ...remainingDefaults]);
        }
      })
      .catch((err) => console.warn("Could not load remote legacy milestones:", err));
  }, []);

  // Calculate which item is closest to the vertical center of the window
  useEffect(() => {
    let ticking = false;

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const viewportCenter = window.innerHeight / 2;
          let closestIndex = 0;
          let minDistance = Infinity;

          rowRefs.current.forEach((el, index) => {
            if (!el) return;
            const rect = el.getBoundingClientRect();
            const elementCenter = rect.top + rect.height / 2;
            const distance = Math.abs(elementCenter - viewportCenter);

            if (distance < minDistance) {
              minDistance = distance;
              closestIndex = index;
            }
          });

          setActiveIdx(closestIndex);
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll(); // Initial check

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Smooth scroll to a selected milestone
  const scrollToMilestone = (index) => {
    const el = rowRefs.current[index];
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  };

  return (
    <div className="min-h-screen bg-transparent text-[#e9eef2] font-['Sora',ui-sans-serif,sans-serif] selection:bg-[#C0C0C0]/30 selection:text-white">
      <Navbar />

      <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-32">
        {/* ── Header ── */}
        <section className="text-center max-w-3xl mx-auto mb-12 sm:mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-white/10 bg-white/[0.04] text-[#C0C0C0] font-mono text-xs tracking-wider uppercase backdrop-blur-md shadow-[0_2px_12px_rgba(0,0,0,0.3)]">
            <span className="w-2 h-2 rounded-full bg-[#C0C0C0] animate-pulse" />
            <span>ANARC NIT AGARTALA · 2019 — PRESENT</span>
          </div>

          {/* Quick Year Navigation Bar */}
          <div className="mt-8 flex items-center justify-center gap-2 flex-wrap">
            {milestones.map((item, idx) => (
              <button
                key={item.id || idx}
                onClick={() => scrollToMilestone(idx)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-mono font-semibold transition-all duration-300 cursor-pointer ${
                  activeIdx === idx
                    ? "bg-[#C0C0C0] text-[#080808] shadow-[0_0_15px_rgba(192,192,192,0.6)] scale-105"
                    : "bg-white/5 text-[#8a9aa6] border border-white/10 hover:border-[#C0C0C0]/40 hover:text-[#F5F5F5]"
                }`}
              >
                {item.yearRange}
              </button>
            ))}
          </div>

          <div className="mt-8 flex items-center justify-center gap-2 text-xs font-mono text-[#55636d]">
            <span>Scroll to walk through the years</span>
            <ChevronDown className="w-3.5 h-3.5 text-[#C0C0C0] animate-bounce" />
          </div>
        </section>

        {/* ── Vertical Timeline Container ── */}
        <div className="relative">
          {/* Continuous Center Glowing Spine (Horizontal Middle of Screen) */}
          <div className="absolute left-4 md:left-1/2 top-0 bottom-0 w-0.5 -translate-x-1/2 bg-gradient-to-b from-transparent via-[#C0C0C0]/40 to-transparent shadow-[0_0_15px_rgba(192,192,192,0.3)] z-0 pointer-events-none" />

          {/* Timeline Milestones */}
          <div className="space-y-24 sm:space-y-36">
            {milestones.map((milestone, idx) => {
              const isEven = idx % 2 === 0;
              const isActive = activeIdx === idx;

              return (
                <div
                  key={milestone.id}
                  ref={(el) => (rowRefs.current[idx] = el)}
                  className={`relative group/row transition-all duration-700 ease-out cursor-default ${
                    isActive
                      ? "scale-100 sm:scale-105 opacity-100 filter-none z-20"
                      : "scale-95 sm:scale-90 opacity-40 blur-[1.5px] hover:opacity-95 hover:blur-none hover:scale-[0.98] z-10"
                  }`}
                >
                  {/* Center Node (Always on timeline line) */}
                  <div
                    onClick={() => scrollToMilestone(idx)}
                    className={`absolute left-4 md:left-1/2 top-10 -translate-x-1/2 z-30 flex items-center justify-center cursor-pointer transition-all duration-500 ${
                      isActive ? "scale-125" : "scale-100 group-hover/row:scale-115"
                    }`}
                  >
                    {/* Pulsing halo when active or row hover */}
                    {isActive ? (
                      <span className="absolute w-12 h-12 rounded-full bg-[#C0C0C0]/30 animate-ping" />
                    ) : (
                      <span className="absolute w-10 h-10 rounded-full bg-[#C0C0C0]/0 group-hover/row:bg-[#C0C0C0]/25 group-hover/row:scale-125 transition-all duration-300" />
                    )}
                    <div
                      className={`w-9 h-9 rounded-full flex items-center justify-center border-2 transition-all duration-500 shadow-lg ${
                        isActive
                          ? "border-[#C0C0C0] bg-[#080808] text-[#C0C0C0] shadow-[0_0_20px_rgba(192,192,192,0.85)]"
                          : "border-[#384854] bg-[#080808]/90 text-[#55636d] group-hover/row:border-[#C0C0C0] group-hover/row:text-[#C0C0C0] group-hover/row:shadow-[0_0_18px_rgba(192,192,192,0.7)]"
                      }`}
                    >
                      <Compass className={`w-4 h-4 transition-transform duration-500 ${isActive ? "rotate-45 text-[#C0C0C0]" : "group-hover/row:rotate-45 group-hover/row:text-[#C0C0C0]"}`} />
                    </div>
                  </div>

                  {/* Desktop Grid Layout: 2 Columns with Line in Center */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-16 items-center pl-12 md:pl-0">
                    
                    {/* LEFT SLOT */}
                    <div
                      className={`flex flex-col ${
                        isEven
                          ? "md:items-end md:text-right order-1" // Date side on even
                          : "md:items-end order-2 md:order-1"   // Photo side on odd
                      }`}
                    >
                      {isEven ? (
                        /* DATE PILL & ARTWORK (On Left for Even) */
                        <DateBadge
                          yearRange={milestone.yearRange}
                          tag={milestone.tag}
                          isActive={isActive}
                          align="right"
                        />
                      ) : (
                        /* PHOTO & CARD (On Left for Odd) */
                        <GroupPhotoCard
                          milestone={milestone}
                          isActive={isActive}
                          onZoom={() => setZoomedPhoto(milestone)}
                        />
                      )}
                    </div>

                    {/* RIGHT SLOT */}
                    <div
                      className={`flex flex-col ${
                        isEven
                          ? "md:items-start order-2"           // Photo side on even
                          : "md:items-start md:text-left order-1 md:order-2" // Date side on odd
                      }`}
                    >
                      {isEven ? (
                        /* PHOTO & CARD (On Right for Even) */
                        <GroupPhotoCard
                          milestone={milestone}
                          isActive={isActive}
                          onZoom={() => setZoomedPhoto(milestone)}
                        />
                      ) : (
                        /* DATE PILL & ARTWORK (On Right for Odd) */
                        <DateBadge
                          yearRange={milestone.yearRange}
                          tag={milestone.tag}
                          isActive={isActive}
                          align="left"
                        />
                      )}
                    </div>

                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </main>

      {/* ── Photo Lightbox Modal Window ── */}
      {zoomedPhoto && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8 bg-black/90 backdrop-blur-md animate-fade-in"
          onClick={() => setZoomedPhoto(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="relative max-w-5xl w-full rounded-3xl border border-[#C0C0C0]/40 bg-[#080808]/95 p-4 sm:p-6 shadow-[0_20px_70px_rgba(0,0,0,0.9),0_0_40px_rgba(192,192,192,0.2)] text-[#e9eef2]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button
              onClick={() => setZoomedPhoto(null)}
              className="absolute top-5 right-5 z-20 p-2 rounded-xl border border-white/10 bg-black/60 text-[#8a9aa6] hover:text-[#C0C0C0] hover:border-[#C0C0C0]/40 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Image Frame */}
            <div className="relative rounded-2xl overflow-hidden max-h-[70vh] bg-black/60 flex items-center justify-center">
              <img
                src={zoomedPhoto.photo}
                alt={zoomedPhoto.title}
                className="w-full h-auto max-h-[70vh] object-contain"
              />
            </div>

            {/* Caption & Metadata */}
            <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-2">
              <div>
                <span className="text-xs font-mono font-bold text-[#C0C0C0] tracking-wider uppercase">
                  {zoomedPhoto.yearRange} · {zoomedPhoto.tag}
                </span>
                <h3 className="text-lg font-bold text-[#f1f7fa]">{zoomedPhoto.title}</h3>
                <p className="text-xs text-[#8a9aa6] mt-0.5">{zoomedPhoto.photoCaption}</p>
              </div>
              <div className="text-xs font-mono text-[#D4AF37] flex items-center gap-1.5">
                <Users className="w-4 h-4" />
                <span>{zoomedPhoto.membersCount}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// SUB-COMPONENTS
// ─────────────────────────────────────────────────────────────

/**
 * Date Badge with Circular Circuit / Monument Illustration
 * Mirrors the user's reference mockup (pill + illustration circle).
 */
function DateBadge({ yearRange, tag, isActive, align = "left" }) {
  const isRight = align === "right";

  return (
    <div
      className={`relative flex flex-col items-center ${
        isRight ? "md:items-end" : "md:items-start"
      } group`}
    >
      {/* Decorative Circular Backdrop (Inspired by reference mockup monument illustration) */}
      <div className="relative w-40 h-40 sm:w-48 sm:h-48 flex items-center justify-center">
        {/* Soft Circular Glow */}
        <div
          className={`absolute inset-0 rounded-full border border-dashed transition-all duration-500 ${
            isActive
              ? "border-[#C0C0C0]/40 bg-[#C0C0C0]/5 shadow-[0_0_30px_rgba(192,192,192,0.15)] animate-[spin_60s_linear_infinite]"
              : "border-white/10 bg-white/[0.02] group-hover:border-[#C0C0C0]/50 group-hover:bg-[#C0C0C0]/5 group-hover:shadow-[0_0_25px_rgba(192,192,192,0.25)]"
          }`}
        />
        <div
          className={`absolute inset-3 rounded-full border transition-all duration-500 ${
            isActive
              ? "border-[#D4AF37]/30"
              : "border-white/5 group-hover:border-[#C0C0C0]/30"
          }`}
        />

        {/* Tech / Circuit Schematic Center Silhouette */}
        <div className="relative z-10 flex flex-col items-center justify-center p-4 text-center">
          <Calendar
            className={`w-10 h-10 transition-colors duration-500 ${
              isActive
                ? "text-[#C0C0C0]"
                : "text-[#4a5863] group-hover:text-[#C0C0C0]"
            }`}
          />
          <span className="text-[10px] font-mono tracking-widest text-[#8a9aa6] uppercase mt-2 group-hover:text-[#F5F5F5] transition-colors">
            BATCH
          </span>
        </div>

        {/* Floating Gradient Pill with Year (Positioned like the sample image) */}
        <div
          className={`absolute z-20 transition-all duration-500 shadow-xl ${
            isRight ? "top-2 sm:right-2" : "top-2 sm:left-2"
          }`}
        >
          <div
            className={`px-5 py-2.5 rounded-full font-mono font-bold tracking-wider text-sm sm:text-base border transition-all duration-500 flex items-center gap-2 cursor-pointer ${
              isActive
                ? "bg-gradient-to-r from-[#C0C0C0] to-[#D4AF37] text-[#080808] border-[#C0C0C0] shadow-[0_0_25px_rgba(192,192,192,0.6)] scale-105"
                : "bg-[rgba(8,8,8,0.85)] text-[#D4AF37] border-[#D4AF37]/40 shadow-[0_4px_16px_rgba(0,0,0,0.4)] group-hover:border-[#C0C0C0] group-hover:text-[#C0C0C0] group-hover:shadow-[0_0_25px_rgba(192,192,192,0.5)] group-hover:scale-105"
            }`}
          >
            <span>{yearRange}</span>
          </div>
        </div>
      </div>

      {/* Sub-tag below badge */}
      <span
        className={`mt-2 text-xs font-mono font-semibold tracking-wider transition-colors uppercase ${
          isActive
            ? "text-[#C0C0C0]"
            : "text-[#55636d] group-hover:text-[#C0C0C0]"
        }`}
      >
        {tag}
      </span>
    </div>
  );
}

/**
 * Group Photo Card with Batch Info, Highlights, and Zoom Preview
 */
function GroupPhotoCard({ milestone, isActive, onZoom }) {
  return (
    <article
      className={`relative w-full max-w-xl rounded-2xl border transition-all duration-500 overflow-hidden backdrop-blur-xl group/card ${
        isActive
          ? "border-[#C0C0C0] bg-[rgba(12,12,12,0.75)] shadow-[0_20px_50px_rgba(0,0,0,0.6),0_0_35px_rgba(192,192,192,0.25)] hover:shadow-[0_20px_50px_rgba(0,0,0,0.7),0_0_45px_rgba(192,192,192,0.4)]"
          : "border-white/10 bg-[rgba(12,12,12,0.55)] shadow-[0_10px_30px_rgba(0,0,0,0.3)] hover:border-[#C0C0C0]/70 hover:shadow-[0_0_35px_rgba(192,192,192,0.3)] hover:bg-[rgba(12,12,12,0.7)]"
      }`}
    >
      {/* ── Photo Container ── */}
      <div className="relative group/photo overflow-hidden h-52 sm:h-64 w-full bg-[#080808]">
        <img
          src={milestone.photo}
          alt={milestone.title}
          className="w-full h-full object-cover transition-transform duration-700 group-hover/photo:scale-105"
        />

        {/* Dark Vignette Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#080808] via-transparent to-transparent opacity-80" />

        {/* Enlarge Button Overlay */}
        <button
          onClick={onZoom}
          className="absolute top-3 right-3 p-2 rounded-xl bg-black/60 border border-white/20 text-[#e9eef2] opacity-0 group-hover/photo:opacity-100 transition-all duration-300 hover:text-[#C0C0C0] hover:border-[#C0C0C0] cursor-pointer"
          title="View Fullsize Photo"
        >
          <Maximize2 className="w-4 h-4" />
        </button>

        {/* Photo Badge */}
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs font-mono">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/70 border border-white/15 text-[#F5F5F5] backdrop-blur-md">
            <Camera className="w-3.5 h-3.5 text-[#C0C0C0]" />
            <span>Group Photo · {milestone.yearRange}</span>
          </span>
          <span className="inline-flex items-center gap-1 text-[#D4AF37] bg-black/70 px-2.5 py-1 rounded-full border border-white/10 backdrop-blur-md">
            <Users className="w-3 h-3" />
            <span>{milestone.membersCount}</span>
          </span>
        </div>
      </div>

      {/* ── Details Body ── */}
      <div className="p-5 sm:p-6 text-left">
        {/* Title & Tagline */}
        <div className="mb-3">
          <h3 className="text-xl sm:text-2xl font-bold text-[#f1f7fa] tracking-tight leading-snug">
            {milestone.title}
          </h3>
          <p className="text-xs sm:text-sm font-mono text-[#C0C0C0] mt-1">
            {milestone.tagline}
          </p>
        </div>

        {/* Narrative Description */}
        <p className="text-xs sm:text-sm text-[#b6c4cc] leading-relaxed mb-4">
          {milestone.description}
        </p>

        {/* Highlights List */}
        {milestone.achievements && milestone.achievements.length > 0 && (
          <div className="pt-3 border-t border-white/10">
            <p className="text-[11px] font-mono uppercase tracking-wider text-[#8a9aa6] mb-2 flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>Key Milestones & Builds:</span>
            </p>
            <ul className="space-y-1.5">
              {milestone.achievements.map((item, i) => (
                <li
                  key={i}
                  className="text-xs text-[#d7e2e8] flex items-start gap-2"
                >
                  <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#C0C0C0] mt-1.5 flex-shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </article>
  );
}
