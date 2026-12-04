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
    <div className="w-full h-full bg-gradient-to-b from-[#1A2456] via-[#252B63] to-[#0B1020] relative overflow-hidden">
      <div className="absolute inset-x-0 bottom-24 h-1 bg-gradient-to-r from-transparent via-[#E83E8C] to-transparent opacity-80" />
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
      className="relative min-h-[560px] md:min-h-[640px] pt-24 pb-24 md:pb-32 overflow-hidden bg-[#0B1020]"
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
        {/* Clean subtle left-edge vignette + smooth bottom fade into #0B1020 */}
        <div className="absolute inset-y-0 left-0 w-full md:w-1/2 bg-gradient-to-r from-[#0B1020]/75 via-[#0B1020]/30 to-transparent pointer-events-none" />
        <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#0B1020] via-[#0B1020]/60 to-transparent pointer-events-none" />
      </div>

      {/* Hero Foreground Copy with soft dark backdrop so text never clashes with the 3D train */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 md:pt-10">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55 }}
          className="max-w-xl space-y-5 bg-slate-950/65 backdrop-blur-sm rounded-3xl p-6 sm:p-8 border border-white/10 shadow-2xl"
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#E83E8C]/20 backdrop-blur-md border border-[#E83E8C]/40 text-[#FF65B4] text-xs font-semibold tracking-widest uppercase">
            <Sparkles className="h-3.5 w-3.5" />
            URBAN MOBILITY INTELLIGENCE
          </div>

          <h1 className="font-display text-4xl sm:text-5xl lg:text-5xl font-bold tracking-tight text-[#F8FAFC] leading-[1.08] drop-shadow-sm">
            Pune&apos;s{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FF65B4] via-[#E83E8C] to-[#B99AFF]">
              Smartest Way
            </span>{" "}
            Across Town.
          </h1>

          <p className="text-sm sm:text-base text-slate-200/95 max-w-lg leading-relaxed">
            Combine PMPML buses, Pune Metro, and verified last-mile pools—with live
            Marathi/Hindi sign scanning, lift-aware routing, and voice guidance.
          </p>

          <div className="flex flex-wrap items-center gap-3.5 pt-2">
            <button
              type="button"
              onClick={onPlanClick}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-[#E83E8C] to-[#B81768] hover:brightness-110 active:scale-[0.99] text-white font-semibold text-sm transition shadow-lg shadow-[#E83E8C]/35 focus:outline-none focus:ring-2 focus:ring-[#FF65B4]"
            >
              Plan Your Journey
              <ArrowRight className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={onExploreClick}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-[#151C30]/80 backdrop-blur-md hover:bg-[#1D2640] text-[#F8FAFC] border border-white/15 font-semibold text-sm transition focus:outline-none focus:ring-2 focus:ring-[#B99AFF]/50"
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
