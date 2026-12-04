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
    acc_guidance = (
        "CRITICAL: Accessibility Mode is ON. For every route, populate 'coach_guidance' with step-free coach/lift guidance (e.g., 'Board Coach 2 (middle) for nearest station lift') and populate 'footpath_warnings' with any steep or uneven last-mile footpath cautions."
        if prefs.accessibility or prefs.minimize_walking
        else "Optionally include 'coach_guidance' and 'footpath_warnings' if helpful."
    )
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

{acc_guidance}

CRITICAL RULES:
- Do NOT claim live metro status, live fares, or live schedules as verified.
- Mark every step's "source_status" as "unverified" or "simulated".
- Include illustrative "co2_saved_kg" (float, e.g. 2.4) and "rupees_saved_vs_cab" (int, e.g. 140) per route.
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
          "instruction": "string",
          "source_status": "unverified"
        }}
      ],
      "estimated_cost_inr": null,
      "estimated_duration_minutes": null,
      "tradeoffs": ["string"],
      "reasoning_summary": "string",
      "confidence_note": "Illustrative recommendation; route details require verification.",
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
    """Deterministic fallback when Gemini API key is not configured or unavailable."""
    is_acc = req.preferences.accessibility or req.preferences.minimize_walking or req.preferences.walking_preference == "low"
    budget_note = f" within ₹{req.budget}" if req.budget is not None else ""

    if req.language == "Hindi":
        summary = f"{req.origin} से {req.destination} के लिए सुझाई गई मल्टीमॉडल यात्रा योजना{budget_note} (डेमो फ़ॉलबैक)।"
        last_mile = "अंतिम चरण के लिए कवर किए गए पिकअप गेट से शेयर्ड ऑटो/कैब चुनें।"
        disclaimer = "AI सेवा अनुपलब्ध होने के कारण यह उदाहरण मार्ग दिखाया गया है। कृपया वास्तविक समय और किराए की पुष्टि करें।"
        coach = "लिफ्ट के सबसे करीब पहुंचने के लिए कोच 2 (मध्य) में चढ़ें।" if is_acc else None
        warnings = ["अंतिम चरण में असमान फुटपाथ से बचने के लिए गेट 2 कवर ऑटो स्टैंड का उपयोग करें।"] if is_acc else []
    elif req.language == "Marathi":
        summary = f"{req.origin} ते {req.destination} साठी सुचवलेला मल्टीमोडल प्रवास आराखडा{budget_note} (डेमो फॉलबॅक)."
        last_mile = "शेवटच्या टप्प्यासाठी कव्हर केलेल्या पिकअप गेटवरून शेअर्ड ऑटो/कॅब निवडा."
        disclaimer = "AI सेवा उपलब्ध नसल्याने हा नमुना मार्ग दाखवला आहे. कृपया प्रत्यक्ष वेळापत्रक आणि भाडे तपासा."
        coach = "स्टेशन लिफ्टजवळ उतरण्यासाठी मधला डबा (Coach 2) निवडा." if is_acc else None
        warnings = ["शेवटच्या टप्प्यात उताराचा/खडबडीत पदपथ टाळण्यासाठी गेट 2 कव्हर पिकअप बे वापरा."] if is_acc else []
    else:
        summary = f"Illustrative multimodal journey from {req.origin} to {req.destination}{budget_note} (offline demo fallback)."
        last_mile = "Use Gate 2 covered shared-cab/auto bay for a step-free last-mile leg." if is_acc else "Short walk or shared auto from the nearest transit stop."
        disclaimer = "AI service is currently unavailable; showing illustrative fallback guidance. Verify live schedules and fares."
        coach = "Board Coach 2 (middle) for nearest step-free lift access at Civil Court Interchange." if is_acc else None
        warnings = ["Steep/uneven footpath flagged near main road exit — use Gate 2 covered pickup bay."] if is_acc else []

    steps_primary = [
        JourneyStep(
            mode="bus",
            instruction=f"Board a low-floor PMPML feeder bus from {req.origin} toward Swargate / Metro corridor.",
            source_status="unverified",
        ),
        JourneyStep(
            mode="metro",
            instruction="Take the Pune Metro corridor toward Civil Court / nearest interchange.",
            source_status="unverified",
        ),
        JourneyStep(
            mode="auto" if is_acc else "walking",
            instruction=f"Complete the last-mile leg to {req.destination} via {'verified shared cab/auto from covered bay' if is_acc else 'walking or shared auto'}.",
            source_status="unverified",
        ),
    ]

    return JourneyPlanResponse(
        journey_summary=summary,
        routes=[
            RouteOption(
                route_name="Step-Free Pink Line + Shared Pool" if is_acc else "Balanced Multimodal (Demo Fallback)",
                steps=steps_primary,
                estimated_cost_inr=85 if req.budget is None or req.budget >= 85 else req.budget,
                estimated_duration_minutes=52,
                tradeoffs=[
                    "Step-free lift priority" if is_acc else "Requires bus-to-metro transfer",
                    "Schedules and fares are illustrative",
                ],
                reasoning_summary=(
                    "Prioritizes step-free coach alignment, low walking, and budget-friendly shared last-mile."
                    if is_acc
                    else "Balances cost and multimodal connectivity across bus, metro, and last-mile."
                ),
                confidence_note="Illustrative fallback recommendation; route details require verification.",
                coach_guidance=coach,
                footpath_warnings=warnings,
                co2_saved_kg=2.4,
                rupees_saved_vs_cab=140,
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
