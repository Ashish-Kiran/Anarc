import React, { useEffect, useState, useMemo } from "react";
import { getActiveEvents } from "../firebase/dbService";
import { Calendar, MapPin, Sparkles, ChevronRight, X, Info } from "lucide-react";

const ItemThumbnail = ({ item }) => (
  <div className="overflow-hidden rounded-xl border border-[rgba(138,164,178,0.2)] bg-[rgba(7,12,18,0.6)] p-3 transition-all duration-300 hover:border-[#5eeaf0]/40">
    {item.photo && (
      <img
        src={item.photo}
        alt={item.title || "Event media"}
        className="h-36 w-full rounded-lg object-cover mb-2.5"
      />
    )}
    <h4 className="text-[#e9eef2] font-semibold text-sm line-clamp-1">
      {item.title}
    </h4>
    {item.explanation && (
      <p className="text-xs text-[#8a9aa6] mt-1 line-clamp-2">
        {item.explanation}
      </p>
    )}
  </div>
);

export default function EventsSection() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedEvent, setSelectedEvent] = useState(null);

  useEffect(() => {
    getActiveEvents()
      .then((data) => {
        setEvents(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching events:", err);
        setError("Failed to load events");
        setLoading(false);
      });
  }, []);

  // Keyboard shortcut: close modal on Escape
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setSelectedEvent(null);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Helper to reliably parse any date representation (string, timestamp object, or ISO)
  const parseDate = (dateVal) => {
    if (!dateVal) return null;
    if (dateVal instanceof Date) return isNaN(dateVal.getTime()) ? null : dateVal;
    if (typeof dateVal.toDate === "function") return dateVal.toDate();
    if (dateVal.seconds) return new Date(dateVal.seconds * 1000);
    if (dateVal._seconds) return new Date(dateVal._seconds * 1000);
    const d = new Date(dateVal);
    return isNaN(d.getTime()) ? null : d;
  };

  // Separate the nearest / most relevant event from other events
  const { nearestEvent, otherEvents } = useMemo(() => {
    if (!events || events.length === 0) return { nearestEvent: null, otherEvents: [] };

    const now = new Date().getTime();

    // Parse timestamp helper
    const getTimestamp = (e) => {
      const d = parseDate(e.date);
      return d ? d.getTime() : 0;
    };

    // Split into upcoming and past
    const withTime = events.map((e) => ({ ...e, _time: getTimestamp(e) }));
    const upcoming = withTime
      .filter((e) => e._time >= now)
      .sort((a, b) => a._time - b._time); // closest future date first

    const past = withTime
      .filter((e) => e._time < now)
      .sort((a, b) => b._time - a._time); // most recent past first

    let featured = null;
    let others = [];

    if (upcoming.length > 0) {
      featured = upcoming[0];
      others = [...upcoming.slice(1), ...past];
    } else {
      featured = past[0] || withTime[0];
      others = past.slice(1);
    }

    return { nearestEvent: featured, otherEvents: others };
  }, [events]);

  const formatDate = (dateVal) => {
    const d = parseDate(dateVal);
    if (!d) return "Date to be announced";
    return d.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const formatDay = (dateVal) => {
    const d = parseDate(dateVal);
    if (!d) return "TBA";
    return d.getDate();
  };

  const formatMonth = (dateVal) => {
    const d = parseDate(dateVal);
    if (!d) return "";
    return d.toLocaleString("en-IN", { month: "short" }).toUpperCase();
  };

  return (
    <main className="min-h-screen py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto text-[#e9eef2] font-['Sora',ui-sans-serif,sans-serif]">
      {/* ── Page Header ── */}
      <div className="text-center mb-12">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-[#5eeaf0]/30 bg-[rgba(94,234,240,0.06)] text-[#5eeaf0] font-mono text-xs font-semibold tracking-wider uppercase mb-4 shadow-[0_0_15px_rgba(94,234,240,0.15)]">
          <Sparkles className="w-3.5 h-3.5 animate-pulse" />
          <span>ANARC · OFFICIAL GATHERINGS</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-[#f1f7fa] leading-tight">
          Club Events & Workshops
        </h1>
        <p className="mt-3 text-sm sm:text-base text-[#8a9aa6] max-w-2xl mx-auto leading-relaxed">
          Explore upcoming hackathons, robotics challenges, guest sessions, and past flagship builds.
        </p>
      </div>

      {/* ── Loading Spinner ── */}
      {loading && (
        <div className="flex flex-col items-center justify-center min-h-[40vh] gap-3">
          <div className="w-8 h-8 rounded-full border-2 border-[#5eeaf0] border-t-transparent animate-spin" />
          <p className="text-xs text-[#8a9aa6] font-mono">Loading schedule...</p>
        </div>
      )}

      {/* ── Error Message ── */}
      {error && (
        <div className="flex items-center justify-center min-h-[40vh]">
          <p className="text-red-400 text-sm font-mono">{error}</p>
        </div>
      )}

      {!loading && !error && events.length === 0 && (
        <div className="flex flex-col items-center justify-center min-h-[40vh] text-center p-8 rounded-2xl border border-[rgba(138,164,178,0.15)] bg-[rgba(8,15,22,0.4)]">
          <Calendar className="w-10 h-10 text-[#55636d] mb-3" />
          <p className="text-[#aebbc4] font-medium text-base">No events scheduled right now</p>
          <p className="text-[#55636d] text-xs mt-1">Check back soon for new robotics workshops and competitions!</p>
        </div>
      )}

      {/* ── 1. Top Featured Nearest Event (Horizontal Split Card with Full Description) ── */}
      {!loading && !error && nearestEvent && (
        <div className="mb-14">
          <div className="flex items-center gap-2 mb-3 px-1 text-xs font-mono font-semibold text-[#d99a5b] tracking-wider uppercase">
            <span className="inline-block w-2 h-2 rounded-full bg-[#d99a5b] animate-ping" />
            <span>Upcoming / Nearest Scheduled Event</span>
          </div>

          <section className="relative overflow-hidden rounded-[24px] border border-[rgba(94,234,240,0.38)] bg-[rgba(8,15,22,0.65)] p-6 sm:p-8 md:p-10 shadow-[0_20px_50px_rgba(0,0,0,0.4),inset_0_1px_rgba(255,255,255,0.08),inset_0_0_35px_rgba(94,234,240,0.04)] backdrop-blur-[24px] transition-all duration-300 hover:border-[#5eeaf0] hover:shadow-[0_20px_60px_rgba(0,0,0,0.5),0_0_30px_rgba(94,234,240,0.15)]">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              
              {/* Left Column: Date Badge + Title + Full Description */}
              <div className="lg:col-span-8 flex flex-col justify-between">
                <div>
                  {/* Category + Date Tags */}
                  <div className="flex flex-wrap items-center gap-2.5 mb-4">
                    <span className="px-3 py-1 rounded-full text-xs font-mono font-semibold tracking-wide bg-[#5eeaf0]/15 text-[#5eeaf0] border border-[#5eeaf0]/30">
                      ANARC · {nearestEvent.name || "EVENT"}
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono text-[#e9eef2] bg-white/5 border border-white/10">
                      <Calendar className="w-3.5 h-3.5 text-[#d99a5b]" />
                      {formatDate(nearestEvent.date)}
                    </span>
                    {nearestEvent.venue && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono text-[#aebbc4] bg-white/5 border border-white/10">
                        <MapPin className="w-3.5 h-3.5 text-[#5eeaf0]" />
                        {nearestEvent.venue}
                      </span>
                    )}
                  </div>

                  {/* Title */}
                  <h2 className="text-2xl sm:text-4xl font-bold text-[#d7f9fa] tracking-tight leading-tight mb-4">
                    {nearestEvent.title}
                  </h2>

                  {/* Description - prominent on nearest event as requested */}
                  <p className="text-sm sm:text-base text-[#b6c4cc] leading-relaxed mb-6 max-w-3xl whitespace-pre-line">
                    {nearestEvent.description}
                  </p>
                </div>

                {/* Sub-items thumbnail row if available */}
                {nearestEvent.items && nearestEvent.items.length > 0 && (
                  <div className="pt-4 border-t border-white/10 mt-2">
                    <p className="text-xs font-mono uppercase tracking-wider text-[#8a9aa6] mb-3">
                      Key Highlights & Segments:
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                      {nearestEvent.items.map((item, idx) => (
                        <ItemThumbnail key={item.id || idx} item={item} />
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Right Column: Prominent Date Box / Quick Specs */}
              <div className="lg:col-span-4 flex flex-col items-center justify-center p-6 rounded-2xl border border-[rgba(94,234,240,0.2)] bg-[rgba(7,12,18,0.7)] text-center h-full min-h-[180px]">
                <div className="flex flex-col items-center justify-center p-4 rounded-xl border border-[#d99a5b]/30 bg-[#d99a5b]/10 w-24 h-24 mb-4 shadow-[0_0_20px_rgba(217,154,91,0.15)]">
                  <span className="text-3xl font-extrabold text-[#f1f7fa] font-mono leading-none">
                    {formatDay(nearestEvent.date)}
                  </span>
                  <span className="text-xs font-mono font-bold text-[#d99a5b] tracking-widest mt-1">
                    {formatMonth(nearestEvent.date)}
                  </span>
                </div>
                <div className="text-xs text-[#8a9aa6] space-y-1">
                  <p className="font-mono text-[#d7f9fa] text-sm font-semibold">
                    {nearestEvent.venue || "Campus Venue"}
                  </p>
                  <p className="text-[#55636d]">Open to all club enthusiasts & students</p>
                </div>
              </div>

            </div>
          </section>
        </div>
      )}

      {/* ── 2. Glowing Section Divider ── */}
      {!loading && !error && otherEvents.length > 0 && (
        <div className="relative flex items-center justify-center my-14">
          <div className="w-full h-px bg-gradient-to-r from-transparent via-[rgba(94,234,240,0.4)] to-transparent" />
          <div className="absolute px-4 bg-[#05080c] text-[11px] font-mono font-bold tracking-[0.2em] text-[#8fd8dd] uppercase flex items-center gap-2">
            <span>ALL OTHER EVENTS & ARCHIVE</span>
            <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-[#5eeaf0]/15 text-[#5eeaf0]">
              {otherEvents.length}
            </span>
          </div>
        </div>
      )}

      {/* ── 3. Other Events Grid (Vertical Cards Only) ── */}
      {!loading && !error && otherEvents.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
          {otherEvents.map((event) => (
            <article
              key={event.id}
              className="group flex flex-col justify-between rounded-2xl border border-[rgba(138,164,178,0.2)] bg-[rgba(8,15,22,0.6)] p-6 shadow-[0_12px_32px_rgba(0,0,0,0.25)] backdrop-blur-[16px] transition-all duration-300 hover:border-[#5eeaf0]/70 hover:shadow-[0_16px_40px_rgba(0,0,0,0.35),0_0_20px_rgba(94,234,240,0.12)] hover:-translate-y-1"
            >
              <div>
                {/* Header Bar: Category + Date */}
                <div className="flex items-center justify-between gap-2 mb-4">
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2.5 py-1 rounded-md bg-[#5eeaf0]/10 text-[#5eeaf0] border border-[#5eeaf0]/25">
                    ANARC · {event.name || "EVENT"}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-xs font-mono text-[#d99a5b]">
                    <Calendar className="w-3.5 h-3.5" />
                    {formatDate(event.date)}
                  </span>
                </div>

                {/* Event Title */}
                <h3 className="text-xl font-bold text-[#d7f9fa] mb-1 leading-snug group-hover:text-[#5eeaf0] transition-colors">
                  {event.title}
                </h3>
              </div>

              {/* Footer: Venue on Left + Simple Hyperlink 'Details >' on Right */}
              <div className="pt-3 border-t border-white/10 mt-4 flex items-center justify-between text-xs text-[#8a9aa6]">
                <span className="inline-flex items-center gap-1.5 truncate max-w-[200px]">
                  <MapPin className="w-3.5 h-3.5 text-[#5eeaf0] flex-shrink-0" />
                  <span className="truncate">{event.venue || "Campus Venue"}</span>
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedEvent(event)}
                  className="font-mono text-xs uppercase tracking-wider text-[#5eeaf0] hover:text-[#d7f9fa] hover:underline flex items-center gap-1 transition-all cursor-pointer group-hover:translate-x-0.5"
                >
                  <span>Details</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* ── 4. Event Details Modal Window ── */}
      {selectedEvent && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-md animate-fade-in"
          onClick={() => setSelectedEvent(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl border border-[#5eeaf0]/40 bg-[#070c12]/95 p-6 sm:p-8 shadow-[0_20px_70px_rgba(0,0,0,0.8),0_0_35px_rgba(94,234,240,0.18)] text-[#e9eef2]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Close (X) Button */}
            <button
              type="button"
              onClick={() => setSelectedEvent(null)}
              className="absolute top-5 right-5 p-2 rounded-xl border border-white/10 bg-white/5 text-[#8a9aa6] hover:text-[#5eeaf0] hover:border-[#5eeaf0]/40 hover:bg-[#5eeaf0]/10 transition-all cursor-pointer"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Meta Tags */}
            <div className="flex flex-wrap items-center gap-2 mb-4 pr-10">
              <span className="px-3 py-1 rounded-full text-xs font-mono font-semibold bg-[#5eeaf0]/15 text-[#5eeaf0] border border-[#5eeaf0]/30 uppercase">
                ANARC · {selectedEvent.name || "EVENT"}
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono text-[#d99a5b] bg-[#d99a5b]/10 border border-[#d99a5b]/25">
                <Calendar className="w-3.5 h-3.5" />
                {formatDate(selectedEvent.date)}
              </span>
              {selectedEvent.venue && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono text-[#aebbc4] bg-white/5 border border-white/10">
                  <MapPin className="w-3.5 h-3.5 text-[#5eeaf0]" />
                  {selectedEvent.venue}
                </span>
              )}
            </div>

            {/* Title */}
            <h2 className="text-2xl sm:text-3xl font-bold text-[#d7f9fa] tracking-tight leading-snug mb-4">
              {selectedEvent.title}
            </h2>

            {/* Full Description */}
            <div className="pt-3 pb-6 border-y border-white/10 my-4">
              <p className="text-xs font-mono uppercase tracking-wider text-[#8a9aa6] mb-2 flex items-center gap-1.5">
                <Info className="w-3.5 h-3.5 text-[#5eeaf0]" />
                <span>Description & Overview</span>
              </p>
              <p className="text-sm sm:text-base text-[#c5d3dc] leading-relaxed whitespace-pre-line">
                {selectedEvent.description || "No detailed description provided for this event."}
              </p>
            </div>

            {/* Highlights / Media Items if available */}
            {selectedEvent.items && selectedEvent.items.length > 0 && (
              <div className="mb-6">
                <p className="text-xs font-mono uppercase tracking-wider text-[#8a9aa6] mb-3">
                  Key Highlights & Media ({selectedEvent.items.length}):
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {selectedEvent.items.map((item, idx) => (
                    <ItemThumbnail key={item.id || idx} item={item} />
                  ))}
                </div>
              </div>
            )}

            {/* Footer */}
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10">
              <button
                type="button"
                onClick={() => setSelectedEvent(null)}
                className="px-5 py-2.5 rounded-xl border border-white/15 bg-white/5 text-sm font-semibold text-[#e9eef2] hover:bg-white/10 transition-colors cursor-pointer"
              >
                Close Window
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
