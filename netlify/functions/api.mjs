// Netlify Function (v2) serving /api/v1/* for MetroMind
// Uses GEMINI_API_KEY if configured in Netlify Environment Variables, otherwise falls back cleanly.

const CROWD_DATA = [
  { station_id: "pune_civil_court", station_name: "Civil Court Interchange", time_slot: "09:00", day_type: "weekday", score: 82, explanation: "Simulated morning office-hour peak at the Purple-Aqua line interchange." },
  { station_id: "pune_civil_court", station_name: "Civil Court Interchange", time_slot: "13:00", day_type: "weekday", score: 42, explanation: "Simulated midday off-peak interchange traffic." },
  { station_id: "pune_civil_court", station_name: "Civil Court Interchange", time_slot: "18:00", day_type: "weekday", score: 88, explanation: "Simulated evening rush hour with heavy interchange transfers." },
  { station_id: "pune_civil_court", station_name: "Civil Court Interchange", time_slot: "21:00", day_type: "weekday", score: 26, explanation: "Simulated late-evening light commuter flow." },
  { station_id: "pune_swargate", station_name: "Swargate", time_slot: "09:00", day_type: "weekday", score: 76, explanation: "Simulated morning bus-to-metro feeder rush from Katraj corridor." },
  { station_id: "pune_swargate", station_name: "Swargate", time_slot: "13:00", day_type: "weekday", score: 48, explanation: "Simulated steady afternoon hub activity." },
  { station_id: "pune_swargate", station_name: "Swargate", time_slot: "18:00", day_type: "weekday", score: 79, explanation: "Simulated evening return commute peak." },
  { station_id: "pune_swargate", station_name: "Swargate", time_slot: "21:00", day_type: "weekday", score: 29, explanation: "Simulated quiet late-evening platform occupancy." },
  { station_id: "pune_shivajinagar", station_name: "Shivajinagar", time_slot: "09:00", day_type: "weekday", score: 71, explanation: "Simulated student and office commuter peak near rail/bus hub." },
  { station_id: "pune_shivajinagar", station_name: "Shivajinagar", time_slot: "13:00", day_type: "weekday", score: 39, explanation: "Simulated moderate midday movement." },
  { station_id: "pune_shivajinagar", station_name: "Shivajinagar", time_slot: "18:00", day_type: "weekday", score: 74, explanation: "Simulated evening bus-metro transfer rush." },
  { station_id: "pune_shivajinagar", station_name: "Shivajinagar", time_slot: "21:00", day_type: "weekday", score: 24, explanation: "Simulated low late-evening crowd." },
  { station_id: "pune_vanaz", station_name: "Vanaz", time_slot: "09:00", day_type: "weekday", score: 55, explanation: "Simulated moderate morning boarding on Aqua Line." },
  { station_id: "pune_vanaz", station_name: "Vanaz", time_slot: "18:00", day_type: "weekday", score: 58, explanation: "Simulated moderate evening arrival volume." },
  { station_id: "pune_pcmc", station_name: "PCMC", time_slot: "09:00", day_type: "weekday", score: 68, explanation: "Simulated morning IT/industrial corridor boarding." },
  { station_id: "pune_pcmc", station_name: "PCMC", time_slot: "18:00", day_type: "weekday", score: 62, explanation: "Simulated moderate evening crowd." }
];

const COMMUTERS = [
  { commuter_id: "demo_user_001", display_label: "Commuter A (Student)", origin_station: "Civil Court Interchange", destination_area: "Hinjawadi Phase 1", departure_window: "18:00-18:30", seats: 2, estimated_total_fare_inr: 150, estimated_solo_fare_inr: 150, mode: "Shared Auto / Cab" },
  { commuter_id: "demo_user_002", display_label: "Commuter B (IT Professional)", origin_station: "Civil Court Interchange", destination_area: "Hinjawadi Phase 1", departure_window: "18:00-18:30", seats: 1, estimated_total_fare_inr: 150, estimated_solo_fare_inr: 150, mode: "Shared Auto / Cab" },
  { commuter_id: "demo_user_003", display_label: "Commuter C (Analyst)", origin_station: "Shivajinagar", destination_area: "Hinjawadi Phase 1", departure_window: "09:00-09:30", seats: 2, estimated_total_fare_inr: 160, estimated_solo_fare_inr: 160, mode: "Shared Cab" },
  { commuter_id: "demo_user_004", display_label: "Commuter D (Researcher)", origin_station: "Swargate", destination_area: "Kothrud / Vanaz", departure_window: "18:00-18:30", seats: 2, estimated_total_fare_inr: 90, estimated_solo_fare_inr: 90, mode: "Shared Auto" },
  { commuter_id: "demo_user_005", display_label: "Commuter E (Designer)", origin_station: "Vanaz", destination_area: "Baner / Balewadi", departure_window: "09:00-09:30", seats: 1, estimated_total_fare_inr: 120, estimated_solo_fare_inr: 120, mode: "Shared Auto" },
  { commuter_id: "demo_user_006", display_label: "Commuter F (Engineer)", origin_station: "PCMC", destination_area: "Hinjawadi Phase 2", departure_window: "09:00-09:30", seats: 2, estimated_total_fare_inr: 140, estimated_solo_fare_inr: 140, mode: "Shared Cab" }
];

const DISRUPTIONS = [
  { scenario_id: "scenario_001", type: "interchange_unavailable", title: "Civil Court Interchange Unavailable", station: "Civil Court Interchange", description: "Simulated interchange disruption at Civil Court between Purple Line and Aqua Line.", status: "simulated" },
  { scenario_id: "scenario_002", type: "feeder_bus_delay", title: "Katraj–Swargate Feeder Bus Delay", station: "Swargate", description: "Simulated 20-minute delay on PMPML feeder buses arriving at Swargate.", status: "simulated" },
  { scenario_id: "scenario_003", type: "station_crowding_alert", title: "Shivajinagar Heavy Crowd Surge", station: "Shivajinagar", description: "Simulated high platform congestion at Shivajinagar during peak commute.", status: "simulated" }
];

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function scoreToCategory(score) {
  if (score <= 30) return "Low";
  if (score <= 65) return "Moderate";
  return "High";
}

async function callGemini({ prompt, imageBase64, imageMime, jsonMode = true }) {
  const apiKey = typeof Netlify !== "undefined" ? Netlify.env.get("GEMINI_API_KEY") : process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "your_gemini_api_key_here") return null;

  const model = (typeof Netlify !== "undefined" ? Netlify.env.get("GEMINI_MODEL") : process.env.GEMINI_MODEL) || "gemini-2.5-flash";
  const parts = [];
  if (imageBase64 && imageMime) {
    parts.push({ inline_data: { mime_type: imageMime, data: imageBase64 } });
  }
  parts.push({ text: prompt });

  const body = {
    contents: [{ role: "user", parts }],
    generationConfig: {
      temperature: 0.3,
      ...(jsonMode ? { responseMimeType: "application/json" } : {}),
    },
  };

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }
  );
  if (!res.ok) return null;
  const data = await res.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) return null;
  if (!jsonMode) return text.trim();
  const cleaned = text.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "");
  return JSON.parse(cleaned);
}

export default async (req) => {
  const url = new URL(req.url);
  const path = url.pathname.replace(/^\/api\/v1/, "") || "/";

  if (req.method === "GET" && path === "/health") {
    return json({ status: "healthy", service: "MetroMind", version: "1.0.0" });
  }

  if (req.method === "GET" && path === "/crowd") {
    const stationQ = (url.searchParams.get("station") || "").trim().toLowerCase();
    const timeQ = (url.searchParams.get("time") || "").trim().toLowerCase();
    const stations = [...new Set(CROWD_DATA.map((r) => r.station_name))].sort();
    const time_slots = [...new Set(CROWD_DATA.map((r) => r.time_slot))].sort();
    const filtered = CROWD_DATA.filter((r) => {
      const okStation = !stationQ || stationQ === "all" || r.station_name.toLowerCase().includes(stationQ) || r.station_id.toLowerCase().includes(stationQ);
      const okTime = !timeQ || timeQ === "all" || r.time_slot.toLowerCase() === timeQ;
      return okStation && okTime;
    }).map((r) => ({
      station_id: r.station_id,
      station: r.station_name,
      time_slot: r.time_slot,
      day_type: r.day_type,
      score: r.score,
      category: scoreToCategory(r.score),
      explanation: r.explanation,
      data_source: "Simulated",
      simulation: true,
    }));
    return json({ stations, time_slots, insights: filtered, simulation: true });
  }

  if (req.method === "GET" && path === "/journey/disruptions") {
    return json({ scenarios: DISRUPTIONS, simulation: true });
  }

  if (req.method === "POST" && path === "/ride-pool/match") {
    const body = await req.json();
    const destQ = (body.destination || "").trim().toLowerCase();
    const stationQ = (body.station || "").trim().toLowerCase();
    const matches = COMMUTERS.filter((c) => {
      const cDest = c.destination_area.toLowerCase();
      const tokens = destQ.split(/\s+/).filter((t) => t.length > 2);
      const destOk = cDest.includes(destQ) || destQ.includes(cDest) || tokens.some((t) => cDest.includes(t));
      const stOk = !stationQ || stationQ === "all" || stationQ === "any" || c.origin_station.toLowerCase().includes(stationQ) || stationQ.includes(c.origin_station.toLowerCase());
      return destOk && stOk && c.seats >= 1;
    }).map((c) => {
      const splitCount = 2 + (c.seats > 1 ? 1 : 0);
      const individual = Math.max(20, Math.round(c.estimated_total_fare_inr / splitCount));
      return {
        commuter_id: c.commuter_id,
        display_label: c.display_label,
        origin_station: c.origin_station,
        destination_area: c.destination_area,
        departure_window: c.departure_window,
        seats_available: c.seats,
        mode: c.mode,
        estimated_individual_cost_inr: individual,
        estimated_solo_cost_inr: c.estimated_solo_fare_inr,
        estimated_savings_inr: Math.max(0, c.estimated_solo_fare_inr - individual),
        match_reason: `Similar destination (${c.destination_area}) & compatible window (${c.departure_window}).`,
        source: "simulated",
      };
    });
    return json({
      matches,
      message: matches.length
        ? `Found ${matches.length} simulated commuter match(es). No real passenger matching or booking is performed.`
        : "No matching simulated commuters were found for this destination and time window.",
      data_source: "Simulated commuters",
      simulation: true,
    });
  }

  if (req.method === "POST" && path === "/journey/plan") {
    const body = await req.json();
    const origin = (body.origin || "").trim();
    const destination = (body.destination || "").trim();
    if (!origin || !destination) return json({ detail: "Origin and destination are required." }, 422);
    const language = body.language || "English";
    const prefs = body.preferences || {};
    const prompt = `Plan an urban multimodal commute in Pune, India in ${language}. Origin: ${origin}, Destination: ${destination}, Budget: ${body.budget ?? "Any"}, Preferences: ${JSON.stringify(prefs)}. Return JSON with keys: journey_summary, routes (array of {route_name, steps:[{mode,instruction,source_status:"unverified"}], estimated_cost_inr:null, estimated_duration_minutes:null, tradeoffs:[], reasoning_summary, confidence_note}), last_mile_recommendation, disclaimer.`;
    try {
      const ai = await callGemini({ prompt, jsonMode: true });
      if (ai?.routes?.length) {
        return json({ ...ai, data_source: "AI-assisted demo", language, ai_powered: true });
      }
    } catch { /* fallback */ }

    return json({
      journey_summary: `Illustrative multimodal journey from ${origin} to ${destination} (demo mode).`,
      routes: [{
        route_name: "Balanced Multimodal (Demo)",
        steps: [
          { mode: "bus", instruction: `Board a local PMPML bus or feeder from ${origin} toward the nearest Pune Metro corridor.`, source_status: "unverified" },
          { mode: "metro", instruction: "Use the Pune Metro corridor toward the interchange closest to your destination.", source_status: "unverified" },
          { mode: prefs.minimize_walking || prefs.accessibility ? "auto" : "walking", instruction: `Complete the last-mile leg to ${destination}.`, source_status: "unverified" },
        ],
        estimated_cost_inr: null,
        estimated_duration_minutes: null,
        tradeoffs: ["Requires bus-to-metro transfer", "Verify live schedules and fares"],
        reasoning_summary: "Balances cost and multimodal connectivity based on your preferences.",
        confidence_note: "Illustrative recommendation; route details require verification.",
      }],
      last_mile_recommendation: "Consider a shared auto or feeder connection for the final leg.",
      disclaimer: "AI-assisted demo guidance. Verify live schedules and fares before travel.",
      data_source: "AI-assisted demo (fallback)",
      language,
      ai_powered: false,
    });
  }

  if (req.method === "POST" && path === "/journey/disrupt") {
    const body = await req.json();
    const ctx = body.journey_context || {};
    const dis = body.disruption || {};
    const language = ctx.language || "English";
    const prompt = `Evaluate a SIMULATED disruption (${dis.type} at ${dis.station}) for journey ${ctx.origin} -> ${ctx.destination} in ${language}. Return JSON: {disruption_summary, impact_on_journey, alternative_routes:[{route_name, steps:[{mode,instruction,source_status:"simulated"}], estimated_cost_inr:null, estimated_duration_minutes:null, tradeoffs:[], reasoning_summary, confidence_note}], reasoning_summary, simulation:true, disclaimer}.`;
    try {
      const ai = await callGemini({ prompt, jsonMode: true });
      if (ai?.alternative_routes?.length) {
        return json({ ...ai, simulation: true, language, ai_powered: true });
      }
    } catch { /* fallback */ }

    return json({
      disruption_summary: `Simulated disruption (${dis.type || "interchange_unavailable"}) detected at ${dis.station || "Demo Station"}.`,
      impact_on_journey: `Your planned connection via ${dis.station || "Demo Station"} is marked unavailable in this simulation.`,
      alternative_routes: [{
        route_name: `Bypass ${dis.station || "Station"} (Simulated Alternative)`,
        steps: [
          { mode: "bus", instruction: `Take a direct PMPML bus corridor from ${ctx.origin || "Origin"} bypassing ${dis.station || "the disrupted station"}.`, source_status: "simulated" },
          { mode: "auto", instruction: `Use a shared auto for the final leg to ${ctx.destination || "Destination"}.`, source_status: "simulated" },
        ],
        estimated_cost_inr: null,
        estimated_duration_minutes: null,
        tradeoffs: ["Avoids disrupted interchange", "Road traffic may vary"],
        reasoning_summary: "Rerouted using direct bus and shared last-mile transport.",
        confidence_note: "Simulated disruption alternative; verify live operations.",
      }],
      reasoning_summary: "Bypassed disrupted interchange based on your preferences.",
      simulation: true,
      disclaimer: "Simulated disruption scenario for demonstration purposes only.",
      language,
      ai_powered: false,
    });
  }

  if (req.method === "POST" && path === "/transit-lens/analyze") {
    const form = await req.formData();
    const file = form.get("file");
    const question = form.get("question") || "Explain this transit sign and tell me what it means.";
    const language = form.get("language") || "English";
    if (!file || typeof file === "string") return json({ detail: "Please upload an image file." }, 400);
    const allowed = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
    if (file.type && !allowed.includes(file.type)) {
      return json({ detail: "Unsupported file type. Please upload a JPEG, PNG, or WebP image." }, 400);
    }
    const buf = Buffer.from(await file.arrayBuffer());
    if (buf.length > 5 * 1024 * 1024) {
      return json({ detail: "Image exceeds the 5 MB upload limit." }, 400);
    }
    const prompt = `Analyze this transit image in ${language}. Question: ${question}. Return JSON: {summary, visible_information:[], translation:string|null, travel_guidance, uncertainty}.`;
    try {
      const ai = await callGemini({
        prompt,
        imageBase64: buf.toString("base64"),
        imageMime: file.type || "image/png",
        jsonMode: true,
      });
      if (ai?.summary) {
        return json({ ...ai, language, ai_powered: true });
      }
    } catch { /* fallback */ }

    return json({
      summary: "Image received and validated, but GEMINI_API_KEY is not configured in Netlify environment variables.",
      visible_information: ["Image uploaded successfully."],
      translation: null,
      travel_guidance: "Add GEMINI_API_KEY in Netlify Site Configuration > Environment Variables to enable live Gemini Vision analysis.",
      uncertainty: "Live visual interpretation requires a configured Gemini API key.",
      language,
      ai_powered: false,
    });
  }

  if (req.method === "POST" && path === "/assistant/chat") {
    const body = await req.json();
    const language = body.language || "English";
    const prompt = `Answer this Pune commuter question concisely in ${language}: ${body.message}. Context: ${body.context || "None"}.`;
    try {
      const reply = await callGemini({ prompt, jsonMode: false });
      if (reply) return json({ reply, language, ai_powered: true, disclaimer: "AI-assisted mobility guidance." });
    } catch { /* fallback */ }
    return json({
      reply: "MetroMind AI assistant is in demo mode. Set GEMINI_API_KEY in Netlify Environment Variables for live Gemini responses.",
      language,
      ai_powered: false,
      disclaimer: "AI-assisted mobility guidance.",
    });
  }

  return json({ detail: "Not found" }, 404);
};

export const config = {
  path: "/api/v1/*",
};
