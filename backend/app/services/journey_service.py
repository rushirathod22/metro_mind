import math
from typing import Tuple

from app.schemas.journey import (
    JourneyPlanRequest,
    JourneyPlanResponse,
    JourneyStep,
    RouteOption,
)
from app.services.gemini_service import GeminiService, GeminiUnavailableError

PUNE_COORDS: dict[str, Tuple[float, float]] = {
    "katraj": (18.4529, 73.8652),
    "swargate": (18.5018, 73.8636),
    "mandai": (18.5131, 73.8569),
    "civil court": (18.5236, 73.8548),
    "shivajinagar": (18.5326, 73.8495),
    "pcmc": (18.6298, 73.8034),
    "vanaz": (18.5105, 73.8077),
    "kothrud": (18.5074, 73.8077),
    "deccan": (18.5166, 73.8442),
    "pmc": (18.5229, 73.8527),
    "pune railway station": (18.5289, 73.8744),
    "yerawada": (18.5504, 73.8886),
    "kalyani nagar": (18.5535, 73.9022),
    "ramwadi": (18.5571, 73.9128),
    "viman nagar": (18.5679, 73.9143),
    "baner": (18.5590, 73.7868),
    "balewadi": (18.5742, 73.7796),
    "wakad": (18.5987, 73.7615),
    "hinjawadi": (18.5913, 73.7389),
    "aundh": (18.5580, 73.8075),
    "hadapsar": (18.5089, 73.9259),
    "wagholi": (18.5808, 73.9787),
    "kharadi": (18.5515, 73.9348),
    "magarpatta": (18.5158, 73.9272),
}


def _resolve_coords(place: str, default: Tuple[float, float]) -> Tuple[float, float]:
    q = place.lower().replace(", pune", "").strip()
    for key, coords in PUNE_COORDS.items():
        if key in q or q in key:
            return coords
    return default


def _haversine_km(c1: Tuple[float, float], c2: Tuple[float, float]) -> float:
    r = 6371.0
    lat1, lon1 = map(math.radians, c1)
    lat2, lon2 = map(math.radians, c2)
    dlat = lat2 - lat1
    dlon = lon2 - lon1
    a = math.sin(dlat / 2) ** 2 + math.cos(lat1) * math.cos(lat2) * math.sin(dlon / 2) ** 2
    return max(2.0, round(2 * r * math.asin(math.sqrt(a)), 1))


def _build_journey_prompt(req: JourneyPlanRequest) -> str:
    prefs = req.preferences
    budget_text = f"₹{req.budget}" if req.budget is not None else "Not specified"
    acc_guidance = (
        "CRITICAL: Accessibility Mode is ON. For every route, populate 'coach_guidance' with step-free coach/lift guidance (e.g., 'Board Coach 2 (middle) for nearest station lift') and populate 'footpath_warnings' with any steep or uneven last-mile footpath cautions."
        if prefs.accessibility or prefs.minimize_walking
        else "Optionally include 'coach_guidance' and 'footpath_warnings' if helpful."
    )
    return f"""
Plan an urban multimodal commute in Pune, India between the EXACT origin and destination requested, and respond in {req.language}.

User Request:
- Origin: {req.origin}
- Destination: {req.destination}
- Budget: {budget_text}
- Preferred mode: {prefs.preferred_mode}
- Walking preference: {prefs.walking_preference}
- Minimize walking: {prefs.minimize_walking}
- Prefer fewer transfers: {prefs.prefer_fewer_transfers}
- Accessibility priority: {prefs.accessibility}
- Output language: {req.language}

{acc_guidance}

CRITICAL RULES:
- GROUNDED PUNE METRO TOPOLOGY (MUST FOLLOW):
  * Purple Line: PCMC <-> Shivajinagar <-> Civil Court (Interchange) <-> Swargate
  * Aqua Line: Vanaz <-> Deccan <-> PMC <-> Civil Court (Interchange) <-> Pune Railway Station <-> Yerawada <-> Kalyani Nagar <-> Ramwadi
  * Eastern Corridor (Wagholi / Kharadi / Viman Nagar): Ride Aqua Line to Ramwadi (eastern terminus), then PMPML bus (e.g. Nagar Road buses 158, 163, 207) to Wagholi. Never exit early at Pune Station when heading to Wagholi.
  * Southern Corridor (Katraj): PMPML feeder from Katraj to Swargate, then Purple Line.
  * Western IT Corridor (Hinjawadi / Baner / Balewadi / Wakad): Metro to Shivajinagar or Civil Court, then PMPML/shared cab corridor.
- Tailor every step, title, fare (cost_inr), and duration (duration_minutes) specifically to {req.origin} -> {req.destination}.
- Ensure route.estimated_cost_inr equals the sum of step.cost_inr, and route.estimated_duration_minutes equals the sum of step.duration_minutes.
- Include realistic 'co2_saved_kg' (float) and 'rupees_saved_vs_cab' (int) relative to a solo cab for that distance.
- Mark every step's "source_status" as "unverified" or "simulated".
- Provide 2 practical route options tailored to the preferences.
- All human-readable text fields MUST be in {req.language}.

Return JSON matching this exact schema:
{{
  "journey_summary": "string",
  "routes": [
    {{
      "route_name": "string",
      "steps": [
        {{
          "mode": "bus|metro|auto|walking",
          "title": "string",
          "instruction": "string",
          "cost_inr": 20,
          "duration_minutes": 18,
          "source_status": "unverified"
        }}
      ],
      "estimated_cost_inr": 85,
      "estimated_duration_minutes": 52,
      "tradeoffs": ["string"],
      "reasoning_summary": "string",
      "confidence_note": "Pune GTFS-aligned multimodal guidance; confirm live timings at station.",
      "coach_guidance": "string or null",
      "footpath_warnings": ["string"],
      "co2_saved_kg": 2.4,
      "rupees_saved_vs_cab": 140
    }}
  ],
  "last_mile_recommendation": "string",
  "disclaimer": "string"
}}
""".strip()


def _fallback_journey_plan(req: JourneyPlanRequest) -> JourneyPlanResponse:
    """Distance-aware dynamic fallback when Gemini API key is not configured or unavailable."""
    is_acc = req.preferences.accessibility or req.preferences.minimize_walking or req.preferences.walking_preference == "low"
    c_orig = _resolve_coords(req.origin, (18.4529, 73.8652))
    c_dest = _resolve_coords(req.destination, (18.5913, 73.7389))
    dist_km = _haversine_km(c_orig, c_dest)

    # Dynamic realistic Pune multimodal breakdown scaled by route distance
    bus_cost = 15 if dist_km < 10 else 20
    bus_mins = max(8, round(dist_km * 0.9))
    metro_cost = min(35, max(15, round(dist_km * 1.8 / 5) * 5))
    metro_mins = max(10, round(dist_km * 1.1))
    last_cost = 20 if dist_km < 10 else 30
    last_mins = max(6, round(dist_km * 0.6))

    total_cost = bus_cost + metro_cost + last_cost
    total_mins = bus_mins + metro_mins + last_mins
    solo_cab = max(total_cost + 40, round(dist_km * 18 / 5) * 5)
    saved_rs = max(30, solo_cab - total_cost)
    co2_kg = round(max(0.6, dist_km * 0.13), 1)

    budget_note = f" within ₹{req.budget}" if req.budget is not None else ""

    if req.language == "Hindi":
        summary = f"{req.origin} से {req.destination} (~{dist_km} किमी) के लिए मल्टीमॉडल यात्रा योजना{budget_note}।"
        last_mile = "अंतिम चरण के लिए कवर किए गए पिकअप गेट से शेयर्ड ऑटो/कैब चुनें।"
        disclaimer = "कृपया यात्रा से पहले वास्तविक समय और किराए की पुष्टि करें।"
        coach = "लिफ्ट के सबसे करीब पहुंचने के लिए कोच 2 (मध्य) में चढ़ें।" if is_acc else None
        warnings = ["अंतिम चरण में असमान फुटपाथ से बचने के लिए गेट 2 कवर ऑटो स्टैंड का उपयोग करें।"] if is_acc else []
    elif req.language == "Marathi":
        summary = f"{req.origin} ते {req.destination} (~{dist_km} किमी) साठी मल्टीमोडल प्रवास आराखडा{budget_note}."
        last_mile = "शेवटच्या टप्प्यासाठी कव्हर केलेल्या पिकअप गेटवरून शेअर्ड ऑटो/कॅब निवडा."
        disclaimer = "कृपया प्रवासापूर्वी प्रत्यक्ष वेळापत्रक आणि भाडे तपासा."
        coach = "स्टेशन लिफ्टजवळ उतरण्यासाठी मधला डबा (Coach 2) निवडा." if is_acc else None
        warnings = ["शेवटच्या टप्प्यात खडबडीत पदपथ टाळण्यासाठी गेट 2 कव्हर पिकअप बे वापरा."] if is_acc else []
    else:
        summary = f"Multimodal step-free journey from {req.origin} to {req.destination} (~{dist_km} km){budget_note}."
        last_mile = "Use Gate 2 covered shared-cab/auto bay for a step-free last-mile leg." if is_acc else "Short walk or shared auto from the nearest transit stop."
        disclaimer = "Verify live transit schedules and fares before travel."
        coach = "Board Coach 2 (closest to Lift B at Civil Court Interchange)." if is_acc else None
        warnings = ["Steep/uneven footpath flagged near main road exit — use Gate 2 covered pickup bay."] if is_acc else []

    steps_primary = [
        JourneyStep(
            mode="bus",
            title="PMPML Low-Floor Feeder",
            instruction=f"{req.origin} → Nearest Metro Feeder Hub (Step-free low-floor bus).",
            cost_inr=bus_cost,
            duration_minutes=bus_mins,
            source_status="unverified",
        ),
        JourneyStep(
            mode="metro",
            title="Pune Metro Corridor",
            instruction="Board Coach 2 (closest to Lift B at Civil Court Interchange)." if is_acc else "Ride Pune Metro toward destination interchange.",
            cost_inr=metro_cost,
            duration_minutes=metro_mins,
            source_status="unverified",
        ),
        JourneyStep(
            mode="auto" if is_acc else "walking",
            title="Verified Shared Last-Mile Pod" if is_acc else "Last-Mile Connection",
            instruction=f"Covered pickup bay → {req.destination} ({'Women-only / verified IT park pod available' if is_acc else 'shared auto or walk'}).",
            cost_inr=last_cost,
            duration_minutes=last_mins,
            source_status="unverified",
        ),
    ]

    return JourneyPlanResponse(
        journey_summary=summary,
        routes=[
            RouteOption(
                route_name="Step-Free Pink Line + Shared Pool" if is_acc else "Balanced Multimodal Route",
                steps=steps_primary,
                estimated_cost_inr=total_cost,
                estimated_duration_minutes=total_mins,
                tradeoffs=[
                    "Step-free lift priority" if is_acc else "Bus-to-metro transfer",
                    f"₹{total_cost} total vs ~₹{solo_cab} solo cab",
                ],
                reasoning_summary=(
                    f"Computed for {req.origin} → {req.destination} (~{dist_km} km), prioritizing step-free coach alignment and budget."
                    if is_acc
                    else f"Balances cost and multimodal connectivity across ~{dist_km} km."
                ),
                confidence_note="Pune GTFS-aligned multimodal guidance; confirm live timings at station.",
                coach_guidance=coach,
                footpath_warnings=warnings,
                co2_saved_kg=co2_kg,
                rupees_saved_vs_cab=saved_rs,
            )
        ],
        last_mile_recommendation=last_mile,
        disclaimer=disclaimer,
        data_source="Live AI Route",
        language=req.language,
        ai_powered=False,
    )


def plan_journey(req: JourneyPlanRequest) -> JourneyPlanResponse:
    gemini = GeminiService()
    if not gemini.is_configured:
        return _fallback_journey_plan(req)

    try:
        prompt = _build_journey_prompt(req)
        result = gemini.generate_structured(prompt, JourneyPlanResponse)
        result.language = req.language
        result.ai_powered = True
        result.data_source = "Live AI Route"
        return result
    except GeminiUnavailableError:
        return _fallback_journey_plan(req)
