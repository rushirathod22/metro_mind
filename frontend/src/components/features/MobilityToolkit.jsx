import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  AlertTriangle,
  Camera,
  CarFront,
  ChevronRight,
  Clock,
  IndianRupee,
  Loader2,
  MapPin,
  ShieldAlert,
  Sparkles,
  Upload,
  Users,
  X,
} from "lucide-react";
import {
  analyzeTransitImage,
  fetchCrowdInsights,
  fetchDisruptionScenarios,
  matchRidePool,
  simulateDisruption,
} from "../../services/api";

export default function MobilityToolkit({
  activeFeature,
  setActiveFeature,
  language,
  journeyForm,
  journeyResult,
}) {
  // Disruption state
  const [scenarios, setScenarios] = useState([]);
  const [selectedScenarioId, setSelectedScenarioId] = useState("scenario_001");
  const [disruptionLoading, setDisruptionLoading] = useState(false);
  const [disruptionError, setDisruptionError] = useState("");
  const [disruptionResult, setDisruptionResult] = useState(null);

  // Transit Lens state
  const [lensFile, setLensFile] = useState(null);
  const [lensPreview, setLensPreview] = useState(null);
  const [lensQuestion, setLensQuestion] = useState("Explain this transit sign and tell me what it means.");
  const [lensLang, setLensLang] = useState(language || "English");
  const [lensLoading, setLensLoading] = useState(false);
  const [lensError, setLensError] = useState("");
  const [lensResult, setLensResult] = useState(null);

  // Crowd state
  const [crowdStation, setCrowdStation] = useState("");
  const [crowdTime, setCrowdTime] = useState("");
  const [crowdData, setCrowdData] = useState({ stations: [], time_slots: [], insights: [] });
  const [crowdLoading, setCrowdLoading] = useState(false);
  const [crowdError, setCrowdError] = useState("");

  // Ride Pool state
  const [poolDest, setPoolDest] = useState("Hinjawadi Phase 1");
  const [poolStation, setPoolStation] = useState("Civil Court Interchange");
  const [poolTime, setPoolTime] = useState("18:00");
  const [poolLoading, setPoolLoading] = useState(false);
  const [poolError, setPoolError] = useState("");
  const [poolResult, setPoolResult] = useState(null);

  useEffect(() => {
    setLensLang(language);
  }, [language]);

  useEffect(() => {
    fetchDisruptionScenarios()
      .then((d) => {
        if (d?.scenarios?.length) {
          setScenarios(d.scenarios);
          setSelectedScenarioId(d.scenarios[0].scenario_id);
        }
      })
      .catch(() => {});
  }, []);

  const loadCrowd = async (st = crowdStation, tm = crowdTime) => {
    setCrowdLoading(true);
    setCrowdError("");
    try {
      const data = await fetchCrowdInsights({ station: st, time: tm });
      setCrowdData(data);
    } catch (err) {
      setCrowdError(err.message || "Simulated crowd data is currently unavailable.");
    } finally {
      setCrowdLoading(false);
    }
  };

  useEffect(() => {
    loadCrowd("", "");
  }, []);

  const handleDisrupt = async () => {
    setDisruptionLoading(true);
    setDisruptionError("");
    const chosen = scenarios.find((s) => s.scenario_id === selectedScenarioId) || {
      type: "interchange_unavailable",
      station: "Civil Court Interchange",
      description: "Simulated interchange disruption",
      status: "simulated",
    };
    try {
      const data = await simulateDisruption({
        journey_context: {
          origin: journeyForm.origin || "Katraj, Pune",
          destination: journeyForm.destination || "Hinjawadi Phase 1, Pune",
          steps: journeyResult?.routes?.[0]?.steps || [],
          budget: journeyForm.budget ? Number(journeyForm.budget) : null,
          language,
          preferences: journeyForm.preferences,
        },
        disruption: {
          scenario_id: chosen.scenario_id,
          type: chosen.type,
          station: chosen.station,
          description: chosen.description,
          status: "simulated",
        },
      });
      setDisruptionResult(data);
    } catch (err) {
      setDisruptionError(err.message || "We couldn't evaluate this disruption.");
    } finally {
      setDisruptionLoading(false);
    }
  };

  const handleLensFile = (e) => {
    const f = e.target.files?.[0];
    setLensError("");
    setLensResult(null);
    if (!f) return;
    if (!["image/jpeg", "image/jpg", "image/png", "image/webp"].includes(f.type)) {
      setLensError("Unsupported file type. Please upload a JPEG, PNG, or WebP image.");
      return;
    }
    if (f.size > 5 * 1024 * 1024) {
      setLensError("Image exceeds the 5 MB upload limit.");
      return;
    }
    setLensFile(f);
    setLensPreview(URL.createObjectURL(f));
  };

  const handleLensAnalyze = async () => {
    if (!lensFile) {
      setLensError("Please select a transit image first.");
      return;
    }
    setLensLoading(true);
    setLensError("");
    try {
      const data = await analyzeTransitImage({
        file: lensFile,
        question: lensQuestion,
        language: lensLang,
      });
      setLensResult(data);
    } catch (err) {
      setLensError(err.message || "This image couldn't be analyzed.");
    } finally {
      setLensLoading(false);
    }
  };

  const handlePoolMatch = async (e) => {
    e.preventDefault();
    if (!poolDest.trim()) {
      setPoolError("Please enter a destination area.");
      return;
    }
    setPoolLoading(true);
    setPoolError("");
    try {
      const data = await matchRidePool({
        destination: poolDest.trim(),
        departure_time: poolTime,
        station: poolStation.trim(),
      });
      setPoolResult(data);
    } catch (err) {
      setPoolError(err.message || "No matching simulated commuters were found.");
    } finally {
      setPoolLoading(false);
    }
  };

  const cards = [
    {
      id: "disruption",
      title: "AI Disruption Agent",
      desc: "Adapt your journey when unexpected disruptions occur.",
      badge: "SIMULATED + AI",
      icon: ShieldAlert,
      accent: "from-[#E83E8C]/25 to-[#B81768]/10",
      preview: (
        <div className="mt-3 p-3 rounded-2xl bg-[#0B1020]/70 border border-[#E83E8C]/25 flex items-center justify-between text-xs">
          <span className="text-[#FFBF69] inline-flex items-center gap-1.5">
            <AlertTriangle className="h-3.5 w-3.5" />
            Interchange alert simulation
          </span>
          <span className="text-[#FF65B4] font-medium">Compare routes →</span>
        </div>
      ),
    },
    {
      id: "lens",
      title: "Transit Lens",
      desc: "Understand station signs and transit information instantly.",
      badge: "GEMINI VISION",
      icon: Camera,
      accent: "from-[#B99AFF]/20 to-[#E83E8C]/10",
      preview: (
        <div className="mt-3 relative h-12 rounded-2xl bg-[#0B1020]/70 border border-white/10 overflow-hidden flex items-center px-3 text-xs text-[#9CA3B8]">
          <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-transparent via-[#FF65B4] to-transparent animate-scan" />
          <span>Upload sign or bus board for {language} explanation</span>
        </div>
      ),
    },
    {
      id: "crowd",
      title: "Crowd Insights",
      desc: "Explore estimated crowd levels and travel patterns.",
      badge: "SIMULATED",
      icon: Users,
      accent: "from-[#E83E8C]/15 to-[#151C30]/60",
      preview: (
        <div className="mt-3 grid grid-cols-3 gap-2">
          {["09:00", "13:00", "18:00"].map((slot, i) => (
            <div key={slot} className="p-2 rounded-xl bg-[#0B1020]/70 border border-white/10 text-center">
              <div className="text-[10px] text-[#9CA3B8]">{slot}</div>
              <div className={`text-xs font-semibold ${i === 1 ? "text-[#38D996]" : "text-[#FF65B4]"}`}>
                {i === 1 ? "Moderate" : "Peak"}
              </div>
            </div>
          ))}
        </div>
      ),
    },
    {
      id: "ridepool",
      title: "Smart Ride Pooling",
      desc: "Discover potential shared last-mile travel opportunities.",
      badge: "SIMULATED",
      icon: CarFront,
      accent: "from-[#B99AFF]/15 to-[#B81768]/10",
      preview: (
        <div className="mt-3 p-3 rounded-2xl bg-[#0B1020]/70 border border-white/10 flex items-center justify-between text-xs text-[#9CA3B8]">
          <span>Civil Court ↔ Hinjawadi Ph-1</span>
          <span className="text-[#38D996] font-semibold">Est. shared savings</span>
        </div>
      ),
    },
  ];

  return (
    <section id="features" className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-8">
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <span className="text-xs font-semibold tracking-widest uppercase text-[#FF65B4]">
          Connected Mobility Suite
        </span>
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F8FAFC]">
          Your AI-powered mobility toolkit
        </h2>
        <p className="text-sm sm:text-base text-[#9CA3B8]">
          Everything you need to make your journey smarter, in one place.
        </p>
      </div>

      {/* 4 Feature Cards (2-col on desktop/tablet, 1-col on mobile) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {cards.map((c, idx) => {
          const Icon = c.icon;
          const isOpen = activeFeature === c.id;
          return (
            <motion.button
              key={c.id}
              type="button"
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.4, delay: idx * 0.06 }}
              whileHover={{ y: -4 }}
              onClick={() => setActiveFeature(isOpen ? null : c.id)}
              className={`text-left glass-card rounded-3xl p-6 bg-gradient-to-br ${c.accent} ${
                isOpen ? "ring-2 ring-[#E83E8C]/70 border-[#E83E8C]/60" : ""
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="h-11 w-11 rounded-2xl bg-[#0B1020]/90 border border-[#E83E8C]/30 flex items-center justify-center text-[#FF65B4]">
                  <Icon className="h-5 w-5" />
                </div>
                <span className="text-[10px] font-semibold px-2.5 py-1 rounded-full bg-[#0B1020]/80 text-[#B99AFF] border border-white/10">
                  {c.badge}
                </span>
              </div>

              <div className="mt-4 flex items-center justify-between gap-2">
                <h3 className="font-display text-lg font-semibold text-[#F8FAFC]">{c.title}</h3>
                <ChevronRight
                  className={`h-4 w-4 text-[#9CA3B8] transition-transform ${
                    isOpen ? "rotate-90 text-[#FF65B4]" : ""
                  }`}
                />
              </div>
              <p className="text-sm text-[#9CA3B8] mt-1">{c.desc}</p>
              {c.preview}
            </motion.button>
          );
        })}
      </div>

      {/* Interactive Feature Workspace Panel */}
      <AnimatePresence mode="wait">
        {activeFeature && (
          <motion.div
            key={activeFeature}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.28 }}
            className="glass-panel rounded-3xl p-6 space-y-5"
          >
            <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-4">
              <h3 className="font-display text-lg font-semibold text-[#F8FAFC]">
                {cards.find((c) => c.id === activeFeature)?.title}
              </h3>
              <button
                type="button"
                onClick={() => setActiveFeature(null)}
                aria-label="Close feature panel"
                className="p-2 rounded-xl bg-[#0B1020]/80 border border-white/10 text-[#9CA3B8] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* A. DISRUPTION AGENT */}
            {activeFeature === "disruption" && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-3">
                  <select
                    value={selectedScenarioId}
                    onChange={(e) => setSelectedScenarioId(e.target.value)}
                    className="flex-1 min-w-[240px] px-4 py-2.5 rounded-2xl bg-[#0B1020] border border-white/15 text-sm text-[#F8FAFC]"
                  >
                    {scenarios.map((s) => (
                      <option key={s.scenario_id} value={s.scenario_id}>
                        {s.title}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={handleDisrupt}
                    disabled={disruptionLoading}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-gradient-to-r from-[#E83E8C] to-[#B81768] text-white font-semibold text-sm disabled:opacity-60"
                  >
                    {disruptionLoading && <Loader2 className="h-4 w-4 animate-spin" />}
                    Simulate Disruption
                  </button>
                </div>

                {disruptionError && (
                  <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-200">
                    {disruptionError}
                  </div>
                )}

                {disruptionResult && (
                  <div className="space-y-4">
                    <div className="p-4 rounded-2xl bg-[#FFBF69]/10 border border-[#FFBF69]/30 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-[#FFBF69]">SIMULATED DISRUPTION</span>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#0B1020] text-[#FF65B4] border border-[#E83E8C]/30">
                          {disruptionResult.ai_powered ? "AI-GENERATED" : "SIMULATED"}
                        </span>
                      </div>
                      <p className="text-sm font-medium text-[#F8FAFC]">{disruptionResult.disruption_summary}</p>
                      <p className="text-xs text-[#9CA3B8]">{disruptionResult.impact_on_journey}</p>
                      <p className="text-xs text-[#B99AFF] pt-1">{disruptionResult.reasoning_summary}</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {disruptionResult.alternative_routes?.map((alt, i) => (
                        <div key={i} className="p-4 rounded-2xl bg-[#0B1020]/80 border border-[#E83E8C]/25 space-y-2">
                          <div className="font-display text-sm font-semibold text-[#FF65B4]">{alt.route_name}</div>
                          <ul className="space-y-1.5 text-xs text-[#F8FAFC]">
                            {alt.steps.map((st, si) => (
                              <li key={si} className="flex gap-2">
                                <span className="text-[#B99AFF] uppercase font-semibold">[{st.mode}]</span>
                                <span>{st.instruction}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* B. TRANSIT LENS */}
            {activeFeature === "lens" && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <label className="flex-1 min-w-[240px] flex items-center justify-center gap-2 border-2 border-dashed border-[#E83E8C]/40 hover:border-[#FF65B4] rounded-2xl p-4 cursor-pointer bg-[#0B1020]/60 transition text-sm text-[#F8FAFC]">
                    <Upload className="h-4 w-4 text-[#FF65B4]" />
                    <span>{lensFile ? lensFile.name : "Upload transit sign / route board (PNG, JPG, WebP)"}</span>
                    <input type="file" accept="image/png,image/jpeg,image/webp" onChange={handleLensFile} className="hidden" />
                  </label>
                  <select
                    value={lensLang}
                    onChange={(e) => setLensLang(e.target.value)}
                    className="px-4 py-3 rounded-2xl bg-[#0B1020] border border-white/15 text-sm text-[#F8FAFC]"
                  >
                    <option value="English">English</option>
                    <option value="Hindi">Hindi</option>
                    <option value="Marathi">Marathi</option>
                  </select>
                </div>

                {lensPreview && (
                  <div className="relative rounded-2xl overflow-hidden border border-white/10 bg-[#070B16] max-h-56 flex justify-center">
                    <img src={lensPreview} alt="Transit preview" className="max-h-56 object-contain" />
                    {lensLoading && (
                      <div className="absolute inset-x-0 top-0 h-1 bg-[#FF65B4] shadow-[0_0_20px_#E83E8C] animate-scan" />
                    )}
                  </div>
                )}

                <div className="flex flex-col sm:flex-row gap-3">
                  <input
                    type="text"
                    value={lensQuestion}
                    onChange={(e) => setLensQuestion(e.target.value)}
                    className="flex-1 px-4 py-2.5 rounded-2xl bg-[#0B1020] border border-white/15 text-sm text-[#F8FAFC]"
                  />
                  <button
                    type="button"
                    onClick={handleLensAnalyze}
                    disabled={lensLoading || !lensFile}
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-2xl bg-gradient-to-r from-[#E83E8C] to-[#B81768] text-white font-semibold text-sm disabled:opacity-50"
                  >
                    {lensLoading && <Loader2 className="h-4 w-4 animate-spin" />}
                    Analyze Sign
                  </button>
                </div>

                {lensError && (
                  <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-200">
                    {lensError}
                  </div>
                )}

                {lensResult && (
                  <div className="p-4 rounded-2xl bg-[#0B1020]/85 border border-[#B99AFF]/30 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#B99AFF]">
                        INTERPRETATION ({lensResult.language})
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#E83E8C]/15 text-[#FF65B4] border border-[#E83E8C]/30">
                        {lensResult.ai_powered ? "AI-GENERATED" : "OFFLINE NOTICE"}
                      </span>
                    </div>
                    <p className="text-sm text-[#F8FAFC]">{lensResult.summary}</p>
                    {lensResult.translation && (
                      <div className="p-3 rounded-xl bg-[#151C30] text-xs text-[#F8FAFC]">
                        <strong className="text-[#FF65B4]">Translation:</strong> {lensResult.translation}
                      </div>
                    )}
                    <p className="text-xs text-[#38D996]">{lensResult.travel_guidance}</p>
                    <p className="text-[11px] text-[#FFBF69]">{lensResult.uncertainty}</p>
                  </div>
                )}
              </div>
            )}

            {/* C. CROWD INSIGHTS */}
            {activeFeature === "crowd" && (
              <div className="space-y-4">
                <div className="flex flex-wrap gap-3">
                  <select
                    value={crowdStation}
                    onChange={(e) => {
                      setCrowdStation(e.target.value);
                      loadCrowd(e.target.value, crowdTime);
                    }}
                    className="px-3.5 py-2 rounded-xl bg-[#0B1020] border border-white/15 text-xs text-[#F8FAFC]"
                  >
                    <option value="">All Stations</option>
                    {crowdData.stations.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                  <select
                    value={crowdTime}
                    onChange={(e) => {
                      setCrowdTime(e.target.value);
                      loadCrowd(crowdStation, e.target.value);
                    }}
                    className="px-3.5 py-2 rounded-xl bg-[#0B1020] border border-white/15 text-xs text-[#F8FAFC]"
                  >
                    <option value="">All Time Windows</option>
                    {crowdData.time_slots.map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                  <span className="text-[11px] px-3 py-1.5 rounded-full bg-[#FFBF69]/15 text-[#FFBF69] border border-[#FFBF69]/30">
                    SIMULATED DATA
                  </span>
                </div>

                {crowdError && (
                  <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-200">
                    {crowdError}
                  </div>
                )}

                {crowdLoading ? (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {[1, 2, 3].map((n) => (
                      <div key={n} className="h-28 rounded-2xl bg-[#0B1020]/70 animate-pulse" />
                    ))}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {crowdData.insights.map((ins, i) => (
                      <div key={i} className="p-4 rounded-2xl bg-[#0B1020]/80 border border-white/10 space-y-2">
                        <div className="flex justify-between items-start gap-2">
                          <div>
                            <div className="text-sm font-semibold text-[#F8FAFC]">{ins.station}</div>
                            <div className="text-[11px] text-[#9CA3B8]">{ins.time_slot} · {ins.day_type}</div>
                          </div>
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#E83E8C]/15 text-[#FF65B4] border border-[#E83E8C]/30">
                            {ins.category}
                          </span>
                        </div>
                        <div className="w-full h-2 rounded-full bg-[#151C30] overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-[#B99AFF] to-[#E83E8C]"
                            style={{ width: `${ins.score}%` }}
                          />
                        </div>
                        <p className="text-[11px] text-[#9CA3B8]">{ins.explanation}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* D. RIDE POOLING */}
            {activeFeature === "ridepool" && (
              <form onSubmit={handlePoolMatch} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    type="text"
                    value={poolDest}
                    onChange={(e) => setPoolDest(e.target.value)}
                    placeholder="Destination area"
                    className="px-3.5 py-2.5 rounded-xl bg-[#0B1020] border border-white/15 text-sm text-[#F8FAFC]"
                  />
                  <input
                    type="text"
                    value={poolStation}
                    onChange={(e) => setPoolStation(e.target.value)}
                    placeholder="Starting station"
                    className="px-3.5 py-2.5 rounded-xl bg-[#0B1020] border border-white/15 text-sm text-[#F8FAFC]"
                  />
                  <div className="flex gap-2">
                    <input
                      type="time"
                      value={poolTime}
                      onChange={(e) => setPoolTime(e.target.value)}
                      className="flex-1 px-3 py-2.5 rounded-xl bg-[#0B1020] border border-white/15 text-sm text-[#F8FAFC]"
                    />
                    <button
                      type="submit"
                      disabled={poolLoading}
                      className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#E83E8C] to-[#B81768] text-white font-semibold text-xs"
                    >
                      {poolLoading ? "Matching..." : "Match"}
                    </button>
                  </div>
                </div>

                {poolError && (
                  <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-200">
                    {poolError}
                  </div>
                )}

                {poolResult && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-xs text-[#9CA3B8]">
                      <span>{poolResult.message}</span>
                      <span className="px-2 py-0.5 rounded-full bg-[#FFBF69]/15 text-[#FFBF69] border border-[#FFBF69]/30">
                        SIMULATED
                      </span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {poolResult.matches.map((m) => (
                        <div key={m.commuter_id} className="p-4 rounded-2xl bg-[#0B1020]/80 border border-white/10 space-y-2">
                          <div className="flex justify-between items-center">
                            <span className="text-sm font-semibold text-[#F8FAFC]">{m.display_label}</span>
                            <span className="text-xs text-[#38D996] font-semibold">
                              Save ~₹{m.estimated_savings_inr}
                            </span>
                          </div>
                          <div className="flex flex-wrap gap-3 text-xs text-[#9CA3B8]">
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="h-3.5 w-3.5 text-[#FF65B4]" />
                              {m.origin_station} → {m.destination_area}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <Clock className="h-3.5 w-3.5 text-[#B99AFF]" />
                              {m.departure_window}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <IndianRupee className="h-3.5 w-3.5 text-[#FFBF69]" />
                              ~₹{m.estimated_individual_cost_inr}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </form>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
