import { Component, Suspense, lazy, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles, TrainFront } from "lucide-react";

const MetroScene3D = lazy(() => import("./MetroScene3D"));

class WebGLErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function StaticHeroFallback() {
  return (
    <div className="w-full h-full bg-gradient-to-b from-[#0B1020] via-[#151C30] to-[#0B1020] relative overflow-hidden">
      <div className="absolute inset-x-0 bottom-24 h-1 bg-gradient-to-r from-transparent via-[#E83E8C] to-transparent opacity-80" />
      <div className="absolute left-1/4 bottom-24 w-3 h-3 rounded-full bg-[#FF65B4] shadow-[0_0_20px_#E83E8C]" />
      <div className="absolute left-1/2 bottom-24 w-3 h-3 rounded-full bg-[#FF65B4] shadow-[0_0_20px_#E83E8C]" />
      <div className="absolute left-3/4 bottom-24 w-3 h-3 rounded-full bg-[#FF65B4] shadow-[0_0_20px_#E83E8C]" />
    </div>
  );
}

const FLOATING_STATIONS = [
  { name: "Civil Court", line: "Pink / Aqua", pos: "top-28 right-[14%] hidden lg:flex" },
  { name: "Swargate Hub", line: "Feeder + Metro", pos: "top-48 right-[6%] hidden xl:flex" },
  { name: "Hinjawadi Ph-1", line: "Last-Mile Node", pos: "bottom-36 right-[18%] hidden lg:flex" },
];

export default function HeroSection({ onPlanClick, onExploreClick }) {
  const [webglSupported, setWebglSupported] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    try {
      const canvas = document.createElement("canvas");
      const gl = canvas.getContext("webgl") || canvas.getContext("experimental-webgl");
      if (!gl) setWebglSupported(false);
    } catch {
      setWebglSupported(false);
    }
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
  }, []);

  return (
    <section
      id="hero"
      className="relative min-h-[560px] md:min-h-[640px] pt-20 pb-24 md:pb-32 overflow-hidden bg-[#0B1020]"
    >
      {/* 3D Background Canvas */}
      <div className="absolute inset-0 z-0">
        {webglSupported ? (
          <WebGLErrorBoundary fallback={<StaticHeroFallback />}>
            <Suspense fallback={<StaticHeroFallback />}>
              <MetroScene3D reducedMotion={reducedMotion} />
            </Suspense>
          </WebGLErrorBoundary>
        ) : (
          <StaticHeroFallback />
        )}
        {/* Atmospheric gradient overlay only on the left so the 3D Pune Metro train & station shine on the right */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B1020] via-[#0B1020]/55 to-transparent pointer-events-none" />
        <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#0B1020] to-transparent pointer-events-none" />
      </div>

      {/* Floating Station Labels */}
      {FLOATING_STATIONS.map((st, i) => (
        <motion.div
          key={st.name}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: reducedMotion ? 0 : [0, -6, 0] }}
          transition={{
            opacity: { duration: 0.6, delay: 0.4 + i * 0.15 },
            y: { duration: 4.5 + i, repeat: Infinity, ease: "easeInOut" },
          }}
          className={`absolute z-10 ${st.pos} items-center gap-2 px-3 py-1.5 rounded-full bg-[#151C30]/80 backdrop-blur-md border border-[#E83E8C]/30 shadow-lg`}
        >
          <span className="h-2 w-2 rounded-full bg-[#FF65B4] animate-pulse" />
          <span className="text-xs font-medium text-[#F8FAFC]">{st.name}</span>
          <span className="text-[10px] text-[#B99AFF]">{st.line}</span>
        </motion.div>
      ))}

      {/* Hero Foreground Copy */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 md:pt-16">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55 }}
          className="max-w-2xl space-y-5"
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#E83E8C]/15 border border-[#E83E8C]/35 text-[#FF65B4] text-xs font-semibold tracking-widest uppercase">
            <Sparkles className="h-3.5 w-3.5" />
            URBAN MOBILITY INTELLIGENCE
          </div>

          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#F8FAFC] leading-[1.08]">
            Your city.{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FF65B4] via-[#E83E8C] to-[#B99AFF]">
              Your route.
            </span>{" "}
            Your way.
          </h1>

          <p className="text-base sm:text-lg text-[#9CA3B8] max-w-xl leading-relaxed">
            Experience smarter urban journeys with AI-powered planning, transit understanding
            and adaptive travel assistance.
          </p>

          <div className="flex flex-wrap items-center gap-3.5 pt-2">
            <button
              type="button"
              onClick={onPlanClick}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-[#E83E8C] to-[#B81768] hover:brightness-110 active:scale-[0.99] text-white font-semibold text-sm transition shadow-lg shadow-[#E83E8C]/30 focus:outline-none focus:ring-2 focus:ring-[#FF65B4]"
            >
              Plan Your Journey
              <ArrowRight className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={onExploreClick}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-[#151C30]/85 hover:bg-[#1D2640] text-[#F8FAFC] border border-white/15 font-semibold text-sm transition focus:outline-none focus:ring-2 focus:ring-[#B99AFF]/50"
            >
              <TrainFront className="h-4 w-4 text-[#FF65B4]" />
              Explore MetroMind
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
