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
    <div className="w-full h-full bg-gradient-to-br from-[#151C30] via-[#1D2640] to-[#0B1020] relative overflow-hidden flex items-center justify-center">
      <div className="absolute inset-x-0 bottom-16 h-1 bg-gradient-to-r from-transparent via-[#E83E8C] to-transparent opacity-80" />
      <TrainFront className="h-14 w-14 text-[#FF65B4]/60" />
    </div>
  );
}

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
      className="relative pt-24 pb-24 md:pb-32 overflow-hidden bg-gradient-to-b from-[#0D1328] via-[#0B1020] to-[#0B1020]"
    >
      {/* Subtle ambient glow */}
      <div className="pointer-events-none absolute -top-24 right-1/4 w-96 h-96 rounded-full bg-[#E83E8C]/10 blur-3xl" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left Column: Crisp Typography with Zero Overlap */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55 }}
          className="lg:col-span-6 space-y-5"
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#E83E8C]/15 border border-[#E83E8C]/35 text-[#FF65B4] text-xs font-semibold tracking-widest uppercase">
            <Sparkles className="h-3.5 w-3.5" />
            URBAN MOBILITY INTELLIGENCE
          </div>

          <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-[#F8FAFC] leading-[1.08]">
            Pune&apos;s{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FF65B4] via-[#E83E8C] to-[#B99AFF]">
              Smartest Way
            </span>{" "}
            Across Town.
          </h1>

          <p className="text-base text-[#9CA3B8] max-w-lg leading-relaxed">
            Combine PMPML buses, Pune Metro, and verified last-mile pools—with live
            Marathi/Hindi sign scanning, lift-aware routing, and voice guidance.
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
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-[#151C30] hover:bg-[#1D2640] text-[#F8FAFC] border border-white/15 font-semibold text-sm transition focus:outline-none focus:ring-2 focus:ring-[#B99AFF]/50"
            >
              <TrainFront className="h-4 w-4 text-[#FF65B4]" />
              Explore MetroMind
            </button>
          </div>
        </motion.div>

        {/* Right Column: Dedicated 3D Pune Metro Stage */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="lg:col-span-6 relative h-[320px] sm:h-[380px] lg:h-[420px] rounded-3xl overflow-hidden border border-[#E83E8C]/30 bg-[#0F1733] shadow-2xl shadow-[#E83E8C]/10"
        >
          {webglSupported ? (
            <WebGLErrorBoundary fallback={<StaticHeroFallback />}>
              <Suspense fallback={<StaticHeroFallback />}>
                <MetroScene3D reducedMotion={reducedMotion} />
              </Suspense>
            </WebGLErrorBoundary>
          ) : (
            <StaticHeroFallback />
          )}

          <div className="pointer-events-none absolute top-3.5 left-3.5 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#0B1020]/80 backdrop-blur-md border border-white/10 text-[11px] font-medium text-[#F8FAFC]">
            <span className="h-2 w-2 rounded-full bg-[#E83E8C] animate-pulse" />
            Pune Metro Pink Line · 3D Live Preview
          </div>
        </motion.div>
      </div>
    </section>
  );
}
