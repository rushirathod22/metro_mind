import { useState } from "react";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  Bus,
  Car,
  Clock,
  Footprints,
  IndianRupee,
  Info,
  Leaf,
  Sparkles,
  TrainFront,
} from "lucide-react";

function modeIcon(mode = "") {
  const m = mode.toLowerCase();
  if (m.includes("metro")) return <TrainFront className="h-4 w-4 text-[#FF65B4]" />;
  if (m.includes("bus")) return <Bus className="h-4 w-4 text-[#B99AFF]" />;
  if (m.includes("auto") || m.includes("cab")) return <Car className="h-4 w-4 text-[#FFBF69]" />;
  return <Footprints className="h-4 w-4 text-[#38D996]" />;
}

function getStatusBadge(status, aiPowered) {
  if (status === "verified") {
    return { label: "LIVE DATA", cls: "bg-[#38D996]/15 text-[#38D996] border-[#38D996]/35" };
  }
  if (status === "simulated") {
    return { label: "SIMULATED", cls: "bg-[#FFBF69]/15 text-[#FFBF69] border-[#FFBF69]/35" };
  }
  return {
    label: aiPowered ? "AI-GENERATED" : "SIMULATED",
    cls: aiPowered
      ? "bg-[#E83E8C]/15 text-[#FF65B4] border-[#E83E8C]/35"
      : "bg-[#FFBF69]/15 text-[#FFBF69] border-[#FFBF69]/35",
  };
}

export default function RouteVisualization({
  journeyResult,
  origin,
  destination,
  onTriggerDisruption,
}) {
  const [selectedRouteIdx, setSelectedRouteIdx] = useState(0);
  const [selectedStepIdx, setSelectedStepIdx] = useState(0);

  if (!journeyResult) return null;

  const routes = journeyResult.routes || [];
  const activeRoute = routes[selectedRouteIdx] || routes[0];
  if (!activeRoute) return null;

  const steps = activeRoute.steps || [];
  const activeStep = steps[selectedStepIdx] || steps[0];

  return (
    <motion.section
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 space-y-6"
    >
      {/* Summary Header */}
      <div className="glass-card rounded-3xl p-6 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Sparkles className="h-5 w-5 text-[#FF65B4]" />
            <h3 className="font-display text-lg font-semibold text-[#F8FAFC]">
              Interactive Route Visualization
            </h3>
            <span
              className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${
                journeyResult.ai_powered
                  ? "bg-[#E83E8C]/15 text-[#FF65B4] border-[#E83E8C]/35"
                  : "bg-[#FFBF69]/15 text-[#FFBF69] border-[#FFBF69]/35"
              }`}
            >
              {journeyResult.ai_powered ? "AI-GENERATED" : "SIMULATED"}
            </span>
          </div>

          <button
            type="button"
            onClick={onTriggerDisruption}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#FFBF69]/15 hover:bg-[#FFBF69]/25 border border-[#FFBF69]/35 text-[#FFBF69] text-xs font-semibold transition"
          >
            <AlertTriangle className="h-3.5 w-3.5" />
            Test Disruption on This Route
          </button>
        </div>

        <p className="text-sm text-[#F8FAFC]">{journeyResult.journey_summary}</p>
        {journeyResult.last_mile_recommendation && (
          <p className="text-xs text-[#B99AFF]">
            Last-mile guidance: {journeyResult.last_mile_recommendation}
          </p>
        )}

        {/* Green Commute & Rupee Impact Tracker */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
          <div className="p-3.5 rounded-2xl bg-[#38D996]/10 border border-[#38D996]/30 flex items-center gap-3">
            <Leaf className="h-5 w-5 text-[#38D996] shrink-0" />
            <div className="text-xs">
              <div className="font-semibold text-[#38D996]">
                Saves ₹{activeRoute.rupees_saved_vs_cab ?? 140} vs. solo cab &amp; cuts{" "}
                {activeRoute.co2_saved_kg ?? 2.4} kg CO₂
              </div>
              <div className="text-[#9CA3B8]">Estimated per-trip commuter &amp; carbon impact</div>
            </div>
          </div>
          <div className="p-3.5 rounded-2xl bg-[#B99AFF]/10 border border-[#B99AFF]/25 flex items-center gap-3">
            <Sparkles className="h-5 w-5 text-[#B99AFF] shrink-0" />
            <div className="text-xs">
              <div className="font-semibold text-[#F8FAFC]">
                Pune City Impact (Simulated)
              </div>
              <div className="text-[#9CA3B8]">
                If 10,000 Katraj–Hinjawadi commuters shift to Metro + Pool, Pune saves ~24 tons CO₂ daily.
              </div>
            </div>
          </div>
        </div>

        {/* Step-Free Micro-Navigation (when Accessibility Mode is ON) */}
        {(activeRoute.coach_guidance || activeRoute.footpath_warnings?.length > 0) && (
          <div className="p-3.5 rounded-2xl bg-[#E83E8C]/10 border border-[#E83E8C]/30 space-y-1 text-xs">
            {activeRoute.coach_guidance && (
              <div className="text-[#FF65B4] font-semibold">
                Step-Free Micro-Navigation: {activeRoute.coach_guidance}
              </div>
            )}
            {activeRoute.footpath_warnings?.map((w, wi) => (
              <div key={wi} className="text-[#FFBF69]">
                Footpath Caution: {w}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Animated Pink Line Path + Interactive Station Nodes */}
      <div className="glass-card rounded-3xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#9CA3B8]">
          <span>
            Origin: <strong className="text-[#F8FAFC]">{origin}</strong> → Destination:{" "}
            <strong className="text-[#F8FAFC]">{destination}</strong>
          </span>
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <IndianRupee className="h-3.5 w-3.5 text-[#FF65B4]" />
              {activeRoute.estimated_cost_inr != null
                ? `~₹${activeRoute.estimated_cost_inr}`
                : "Illustrative"}
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5 text-[#B99AFF]" />
              {activeRoute.estimated_duration_minutes != null
                ? `~${activeRoute.estimated_duration_minutes} min`
                : "Illustrative"}
            </span>
          </div>
        </div>

        {/* Animated SVG Pink Route Path */}
        <div className="relative py-4 overflow-x-auto">
          <div className="min-w-[520px] relative">
            <svg className="w-full h-10 overflow-visible" viewBox="0 0 1000 40" preserveAspectRatio="none">
              <line x1="30" y1="20" x2="970" y2="20" stroke="#1D2640" strokeWidth="6" strokeLinecap="round" />
              <motion.line
                x1="30"
                y1="20"
                x2="970"
                y2="20"
                stroke="url(#pinkLineGrad)"
                strokeWidth="6"
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.9, ease: "easeOut" }}
              />
              <defs>
                <linearGradient id="pinkLineGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#E83E8C" />
                  <stop offset="50%" stopColor="#FF65B4" />
                  <stop offset="100%" stopColor="#B99AFF" />
                </linearGradient>
              </defs>
            </svg>

            <div className="flex justify-between items-start -mt-8 px-2">
              {steps.map((step, idx) => {
                const selected = idx === selectedStepIdx;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedStepIdx(idx)}
                    className="flex flex-col items-center gap-2 group focus:outline-none max-w-[160px]"
                  >
                    <span
                      className={`h-7 w-7 rounded-full flex items-center justify-center border-2 transition ${
                        selected
                          ? "bg-[#E83E8C] border-[#FF65B4] text-white scale-110 shadow-[0_0_16px_rgba(232,62,140,0.65)]"
                          : "bg-[#0B1020] border-[#E83E8C]/60 text-[#F8FAFC] group-hover:border-[#FF65B4]"
                      }`}
                    >
                      <span className="text-[11px] font-bold">{idx + 1}</span>
                    </span>
                    <span
                      className={`text-xs font-medium capitalize px-2 py-0.5 rounded-lg ${
                        selected ? "text-[#FF65B4] bg-[#E83E8C]/10" : "text-[#9CA3B8]"
                      }`}
                    >
                      {step.mode}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Selected Step Details */}
        {activeStep && (
          <motion.div
            key={`${selectedRouteIdx}-${selectedStepIdx}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-4 rounded-2xl bg-[#0B1020]/80 border border-[#E83E8C]/25 flex items-start gap-3.5"
          >
            <div className="p-2.5 rounded-xl bg-[#151C30] border border-white/10">
              {modeIcon(activeStep.mode)}
            </div>
            <div className="flex-1 space-y-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#FF65B4]">
                  Segment {selectedStepIdx + 1} · {activeStep.mode}
                </span>
                <span
                  className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                    getStatusBadge(activeStep.source_status, journeyResult.ai_powered).cls
                  }`}
                >
                  {getStatusBadge(activeStep.source_status, journeyResult.ai_powered).label}
                </span>
              </div>
              <p className="text-sm text-[#F8FAFC]">{activeStep.instruction}</p>
            </div>
          </motion.div>
        )}
      </div>

      {/* Route Alternatives (horizontally scrollable on mobile, grid on desktop) */}
      <div className="flex md:grid md:grid-cols-2 gap-4 overflow-x-auto pb-2 snap-x">
        {routes.map((route, idx) => {
          const isSelected = idx === selectedRouteIdx;
          return (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              onClick={() => {
                setSelectedRouteIdx(idx);
                setSelectedStepIdx(0);
              }}
              className={`min-w-[290px] snap-start cursor-pointer rounded-3xl p-5 border transition space-y-3 ${
                isSelected
                  ? "bg-[#151C30]/95 border-[#E83E8C]/60 shadow-lg shadow-[#E83E8C]/10"
                  : "bg-[#151C30]/55 border-white/10 hover:border-[#E83E8C]/35"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <h4 className="font-display text-sm font-semibold text-[#F8FAFC]">
                  {route.route_name}
                </h4>
                <span className="text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-[#E83E8C]/15 text-[#FF65B4] border border-[#E83E8C]/30">
                  {isSelected ? "Active" : `Option ${idx + 1}`}
                </span>
              </div>
              <p className="text-xs text-[#9CA3B8]">{route.reasoning_summary}</p>
              {route.tradeoffs?.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {route.tradeoffs.map((t, i) => (
                    <span
                      key={i}
                      className="text-[11px] px-2.5 py-0.5 rounded-lg bg-[#0B1020]/80 text-[#9CA3B8] border border-white/10"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              )}
              <div className="flex items-center gap-1.5 text-[11px] text-[#9CA3B8] pt-1">
                <Info className="h-3.5 w-3.5 text-[#B99AFF] shrink-0" />
                <span>{route.confidence_note}</span>
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.section>
  );
}
