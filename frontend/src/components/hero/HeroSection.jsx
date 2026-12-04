import { motion } from "framer-motion";
import { ArrowRight, Sparkles, TrainFront } from "lucide-react";

export default function HeroSection({ onPlanClick, onExploreClick }) {
  return (
    <section
      id="hero"
      className="relative min-h-[580px] md:min-h-[660px] pt-24 pb-24 md:pb-32 overflow-hidden bg-[#0B1020]"
    >
      {/* Photorealistic Daytime 3D Pune Metro Pink Line Render */}
      <div className="absolute inset-0 z-0">
        <img
          src="/images/pune-metro-hero.jpg"
          alt="Pune Metro Pink Line elevated viaduct and glass station"
          className="w-full h-full object-cover object-center"
        />
        {/* Subtle left sky wash for crisp dark typography + smooth bottom transition into #0B1020 */}
        <div className="absolute inset-y-0 left-0 w-full md:w-1/2 bg-gradient-to-r from-[#E0F2FE]/75 via-[#E0F2FE]/30 to-transparent pointer-events-none" />
        <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#0B1020] via-[#0B1020]/55 to-transparent pointer-events-none" />
      </div>

      {/* Hero Foreground Copy — Dark Navy on Bright Sky (matching reference) */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 md:pt-12">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55 }}
          className="max-w-xl space-y-5"
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#E83E8C] text-white text-xs font-semibold tracking-widest uppercase shadow-md shadow-[#E83E8C]/30">
            <Sparkles className="h-3.5 w-3.5" />
            URBAN MOBILITY INTELLIGENCE
          </div>

          <h1 className="font-display text-4xl sm:text-5xl lg:text-5xl font-bold tracking-tight text-[#0B1020] leading-[1.08]">
            Pune&apos;s{" "}
            <span className="text-[#E83E8C]">Smartest Way</span>{" "}
            Across Town.
          </h1>

          <p className="text-sm sm:text-base text-[#1E293B] font-medium max-w-lg leading-relaxed">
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
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-white/85 backdrop-blur-md hover:bg-white text-[#0B1020] border border-slate-900/15 font-semibold text-sm transition shadow-md focus:outline-none focus:ring-2 focus:ring-[#E83E8C]/40"
            >
              <TrainFront className="h-4 w-4 text-[#E83E8C]" />
              Explore MetroMind
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
