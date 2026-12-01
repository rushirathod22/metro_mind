from app.schemas.journey import (
    JourneyPlanRequest,
    JourneyPlanResponse,
    JourneyStep,
    RouteOption,
)
from app.services.gemini_service import GeminiService, GeminiUnavailableError


def _build_journey_prompt(req: JourneyPlanRequest) -> str:
    prefs = req.preferences
    budget_text = f"₹{req.budget}" if req.budget is not None else "Not specified"
    return f"""
Plan an urban multimodal commute in Pune, India (or the specified locations) and respond in {req.language}.

User Request:
- Origin: {req.origin}
- Destination: {req.destination}
- Budget: {budget_text}
- Preferred mode: {prefs.preferred_mode}
- Walking preference: {prefs.walking_preference}
- Minimize walking: {prefs.minimize_walking}
- Prefer fewer transfers: {prefs.prefer_fewer_transfers}
- Accessibility priority (low walking, avoid stairs/complex transfers where possible): {prefs.accessibility}
- Output language: {req.language}

CRITICAL RULES:
- Do NOT claim live metro status, live fares, or live schedules as verified.
- Mark every step's "source_status" as "unverified" or "simulated" (use "unverified" for general route guidance).
- Keep "estimated_cost_inr" and "estimated_duration_minutes" as null unless clearly illustrative, or provide realistic illustrative estimates and state in "confidence_note" that they are illustrative and require verification.
- Provide 2 practical route options (e.g., Balanced Multimodal Option, Budget/Low-Walking Option) tailored to the preferences.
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
          "instruction": "string",
          "source_status": "unverified"
        }}
      ],
      "estimated_cost_inr": null,
      "estimated_duration_minutes": null,
      "tradeoffs": ["string"],
      "reasoning_summary": "string",
      "confidence_note": "Illustrative recommendation; route details require verification."
    }}
  ],
  "last_mile_recommendation": "string",
  "disclaimer": "string"
}}
""".strip()


def _fallback_journey_plan(req: JourneyPlanRequest) -> JourneyPlanResponse:
    """Deterministic fallback when Gemini API key is not configured or unavailable."""
    low_walk = req.preferences.minimize_walking or req.preferences.accessibility or req.preferences.walking_preference == "low"
    budget_note = f" within ₹{req.budget}" if req.budget is not None else ""

    if req.language == "Hindi":
        summary = f"{req.origin} से {req.destination} के लिए सुझाई गई मल्टीमॉडल यात्रा योजना{budget_note} (डेमो फ़ॉलबैक)।"
        last_mile = "अंतिम चरण के लिए कम पैदल दूरी वाले शेयर्ड ऑटो या फीडर विकल्प पर विचार करें।"
        disclaimer = "AI सेवा अनुपलब्ध होने के कारण यह उदाहरण मार्ग दिखाया गया है। कृपया वास्तविक समय और किराए की पुष्टि करें।"
    elif req.language == "Marathi":
        summary = f"{req.origin} ते {req.destination} साठी सुचवलेला मल्टीमोडल प्रवास आराखडा{budget_note} (डेमो फॉलबॅक)."
        last_mile = "शेवटच्या टप्प्यासाठी कमी चालण्याचा शेअर्ड ऑटो किंवा फीडर पर्याय निवडा."
        disclaimer = "AI सेवा उपलब्ध नसल्याने हा नमुना मार्ग दाखवला आहे. कृपया प्रत्यक्ष वेळापत्रक आणि भाडे तपासा."
    else:
        summary = f"Illustrative multimodal journey from {req.origin} to {req.destination}{budget_note} (offline demo fallback)."
        last_mile = "Consider a shared auto or feeder connection for the final leg to minimize walking." if low_walk else "Short walk or shared auto from the nearest transit stop."
        disclaimer = "AI service is currently unavailable; showing illustrative fallback guidance. Verify live schedules and fares."

    steps_primary = [
        JourneyStep(
            mode="bus",
            instruction=f"Board a local PMPML bus or feeder connection from {req.origin} toward the nearest Pune Metro corridor.",
            source_status="unverified",
        ),
        JourneyStep(
            mode="metro",
            instruction="Use the Pune Metro corridor toward the interchange closest to your destination.",
            source_status="unverified",
        ),
        JourneyStep(
            mode="auto" if low_walk else "walking",
            instruction=f"Complete the last-mile leg to {req.destination} via {'shared auto to minimize walking' if low_walk else 'walking or shared auto'}.",
            source_status="unverified",
        ),
    ]

    return JourneyPlanResponse(
        journey_summary=summary,
        routes=[
            RouteOption(
                route_name="Balanced Multimodal (Demo Fallback)",
                steps=steps_primary,
                estimated_cost_inr=None,
                estimated_duration_minutes=None,
                tradeoffs=[
                    "Requires bus-to-metro transfer",
                    "Schedules and fares are unverified in offline fallback mode",
                ],
                reasoning_summary=(
                    "Prioritizes low walking and fewer transfers based on your preferences."
                    if low_walk
                    else "Balances cost and multimodal connectivity across bus, metro, and last-mile."
                ),
                confidence_note="Illustrative fallback recommendation; route details require verification.",
            )
        ],
        last_mile_recommendation=last_mile,
        disclaimer=disclaimer,
        data_source="AI-assisted demo (fallback)",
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
        result.data_source = "AI-assisted demo"
        return result
    except GeminiUnavailableError:
        return _fallback_journey_plan(req)
