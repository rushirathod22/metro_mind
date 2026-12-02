import { useState } from "react";
import { Send, Sparkles } from "lucide-react";
import TopNav from "./components/navigation/TopNav";
import HeroSection from "./components/hero/HeroSection";
import FloatingJourneySearch from "./components/journey/FloatingJourneySearch";
import RouteVisualization from "./components/routes/RouteVisualization";
import MobilityToolkit from "./components/features/MobilityToolkit";
import { askAssistant, planJourney } from "./services/api";

export default function App() {
  const [city, setCity] = useState("Pune");
  const [language, setLanguage] = useState("English");
  const [accessibility, setAccessibility] = useState(false);
  const [activeFeature, setActiveFeature] = useState(null);

  const [journeyForm, setJourneyForm] = useState({
    origin: "Katraj, Pune",
    destination: "Hinjawadi Phase 1, Pune",
    budget: 100,
    preset: "balanced",
    preferences: {
      minimize_walking: true,
      prefer_fewer_transfers: false,
      accessibility: false,
      walking_preference: "low",
      preferred_mode: "any",
    },
  });

  const [journeyLoading, setJourneyLoading] = useState(false);
  const [journeyError, setJourneyError] = useState("");
  const [journeyResult, setJourneyResult] = useState(null);

  // Multilingual Companion Q&A
  const [chatInput, setChatInput] = useState("");
  const [chatReply, setChatReply] = useState("");
  const [chatLoading, setChatLoading] = useState(false);

  const handlePlanJourney = async () => {
    if (!journeyForm.origin.trim()) {
      setJourneyError("Please enter a starting point.");
      return;
    }
    if (!journeyForm.destination.trim()) {
      setJourneyError("Please enter a destination.");
      return;
    }
    setJourneyLoading(true);
    setJourneyError("");
    try {
      const data = await planJourney({
        origin: journeyForm.origin.trim(),
        destination: journeyForm.destination.trim(),
        budget: journeyForm.budget === "" ? null : Number(journeyForm.budget),
        language,
        preferences: {
          ...journeyForm.preferences,
          accessibility: accessibility || journeyForm.preferences.accessibility,
        },
      });
      setJourneyResult(data);
    } catch (err) {
      setJourneyError(err.message || "We couldn't generate your journey. Please try again.");
    } finally {
      setJourneyLoading(false);
    }
  };

  const handleAsk = async (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    setChatLoading(true);
    try {
      const res = await askAssistant({
        message: chatInput,
        language,
        context: journeyResult ? journeyResult.journey_summary : undefined,
      });
      setChatReply(res.reply);
    } catch (err) {
      setChatReply(err.message);
    } finally {
      setChatLoading(false);
    }
  };

  const scrollTo = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="min-h-screen bg-[#0B1020] text-[#F8FAFC]">
      <TopNav
        city={city}
        setCity={setCity}
        language={language}
        setLanguage={setLanguage}
        accessibility={accessibility}
        setAccessibility={(val) => {
          setAccessibility(val);
          setJourneyForm((prev) => ({
            ...prev,
            preferences: { ...prev.preferences, accessibility: val },
          }));
        }}
      />

      <main>
        <HeroSection
          onPlanClick={() => scrollTo("planner")}
          onExploreClick={() => scrollTo("features")}
        />

        <FloatingJourneySearch
          form={journeyForm}
          onChange={setJourneyForm}
          onSubmit={handlePlanJourney}
          loading={journeyLoading}
          error={journeyError}
        />

        <RouteVisualization
          journeyResult={journeyResult}
          origin={journeyForm.origin}
          destination={journeyForm.destination}
          onTriggerDisruption={() => {
            setActiveFeature("disruption");
            scrollTo("features");
          }}
        />

        <MobilityToolkit
          activeFeature={activeFeature}
          setActiveFeature={setActiveFeature}
          language={language}
          journeyForm={journeyForm}
          journeyResult={journeyResult}
        />

        {/* Section 5 / Footer: Multilingual Companion & About */}
        <section id="about" className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-20 space-y-8">
          <div className="glass-card rounded-3xl p-6 sm:p-8 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-[#FF65B4]" />
                <h3 className="font-display text-lg font-semibold text-[#F8FAFC]">
                  Multilingual Travel Companion ({language})
                </h3>
              </div>
              <span className="text-xs text-[#9CA3B8]">
                City: <strong className="text-[#F8FAFC]">{city}</strong>
              </span>
            </div>

            <form onSubmit={handleAsk} className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder={`Ask MetroMind anything about ${city} transit in ${language}...`}
                className="flex-1 px-4 py-3 rounded-2xl bg-[#0B1020]/90 border border-white/10 text-sm text-[#F8FAFC] placeholder-[#9CA3B8]/60 focus:outline-none focus:border-[#E83E8C]"
              />
              <button
                type="submit"
                disabled={chatLoading}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-[#E83E8C] to-[#B81768] text-white font-semibold text-sm disabled:opacity-60"
              >
                <Send className="h-4 w-4" />
                {chatLoading ? "Thinking..." : "Ask"}
              </button>
            </form>

            {chatReply && (
              <div className="p-4 rounded-2xl bg-[#0B1020]/80 border border-[#E83E8C]/25 text-sm text-[#F8FAFC] whitespace-pre-wrap">
                {chatReply}
              </div>
            )}
          </div>

          <footer className="text-center text-xs text-[#9CA3B8] pt-4 border-t border-white/10">
            <p className="font-display text-sm text-[#F8FAFC] mb-1">
              MetroMind — Think smarter. Travel better.
            </p>
            <p>
              Powered by Google Gemini · Simulated crowd, disruption & ride-pooling datasets are
              explicitly labelled. Verify live transit schedules before travel.
            </p>
          </footer>
        </section>
      </main>
    </div>
  );
}
