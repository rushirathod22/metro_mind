import { useState } from "react";
import Sidebar from "./components/Sidebar";
import CrowdPage from "./pages/CrowdPage";
import Dashboard from "./pages/Dashboard";
import JourneyPlanner from "./pages/JourneyPlanner";
import PreferencesPage from "./pages/PreferencesPage";
import RidePoolPage from "./pages/RidePoolPage";
import TransitLensPage from "./pages/TransitLensPage";

export default function App() {
  const [activeTab, setActiveTab] = useState("overview");
  const [language, setLanguage] = useState("English");
  const [accessibility, setAccessibility] = useState(false);
  const [journeyResult, setJourneyResult] = useState(null);

  return (
    <div className="min-h-screen bg-navy-950 text-slate-100 flex">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        language={language}
        accessibility={accessibility}
      />

      <main className="flex-1 min-w-0 pb-20 md:pb-8">
        <header className="sticky top-0 z-30 bg-navy-950/85 backdrop-blur border-b border-slate-800/80 px-4 sm:px-8 py-3.5 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-semibold text-white capitalize">
              {activeTab === "overview"
                ? "Mobility Overview"
                : activeTab === "journey"
                ? "Journey Planner & Disruption Agent"
                : activeTab === "lens"
                ? "Transit Lens"
                : activeTab === "crowd"
                ? "Crowd Insights"
                : activeTab === "ridepool"
                ? "Smart Ride Pooling"
                : "Preferences"}
            </h2>
            <p className="text-[11px] text-slate-400">
              MetroMind · Adaptive Urban Transit Intelligence
            </p>
          </div>

          <div className="flex items-center gap-2">
            <select
              aria-label="Select Language"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg bg-navy-900 border border-slate-700 text-xs text-slate-200 focus:outline-none focus:border-teal-400"
            >
              <option value="English">English</option>
              <option value="Hindi">Hindi</option>
              <option value="Marathi">Marathi</option>
            </select>
          </div>
        </header>

        <div className="max-w-6xl mx-auto p-4 sm:p-8">
          {activeTab === "overview" && (
            <Dashboard
              onNavigate={setActiveTab}
              journeyResult={journeyResult}
              language={language}
              accessibility={accessibility}
            />
          )}
          {activeTab === "journey" && (
            <JourneyPlanner
              language={language}
              accessibility={accessibility}
              journeyResult={journeyResult}
              setJourneyResult={setJourneyResult}
            />
          )}
          {activeTab === "lens" && <TransitLensPage language={language} />}
          {activeTab === "crowd" && <CrowdPage />}
          {activeTab === "ridepool" && <RidePoolPage />}
          {activeTab === "preferences" && (
            <PreferencesPage
              language={language}
              setLanguage={setLanguage}
              accessibility={accessibility}
              setAccessibility={setAccessibility}
            />
          )}
        </div>
      </main>
    </div>
  );
}
