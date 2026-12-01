from typing import Optional

from app.schemas.journey import SupportedLanguage
from app.schemas.transit import TransitLensResponse
from app.services.gemini_service import GeminiService, GeminiUnavailableError


def _build_transit_lens_prompt(question: Optional[str], language: SupportedLanguage) -> str:
    q_text = question.strip() if question and question.strip() else "Explain what this transit image shows and how a commuter should use it."
    return f"""
Analyze this uploaded transit image (station signage, route map, bus board, transit notice, or ticket/platform info).

User Question: {q_text}
Target Output Language: {language}

RULES:
- Summarize what is visible in the image.
- List key visible text, route numbers, station names, or symbols in "visible_information".
- If text is in another language (e.g., Marathi/Hindi/English) or translation is helpful, provide a clear translation in "translation" into {language}.
- Provide practical, easy-to-understand "travel_guidance" in {language}.
- If any part of the image is blurry, cropped, or ambiguous, clearly state that in "uncertainty". Never present uncertain text as definitive.

Return JSON matching this exact schema:
{{
  "summary": "string",
  "visible_information": ["string"],
  "translation": "string or null",
  "travel_guidance": "string",
  "uncertainty": "string"
}}
""".strip()


def analyze_transit_image(
    image_bytes: bytes,
    image_mime: str,
    question: Optional[str] = None,
    language: SupportedLanguage = "English",
) -> TransitLensResponse:
    gemini = GeminiService()
    if not gemini.is_configured:
        return TransitLensResponse(
            summary="Image received and validated, but Gemini AI vision is not configured in this environment.",
            visible_information=["Image uploaded successfully (Gemini API key required for live vision analysis)."],
            translation=None,
            travel_guidance="Add a valid GEMINI_API_KEY in the backend environment to enable live multimodal signage interpretation.",
            uncertainty="Live visual interpretation could not run without a configured Gemini API key.",
            language=language,
            ai_powered=False,
        )

    try:
        prompt = _build_transit_lens_prompt(question, language)
        result = gemini.generate_structured(
            prompt=prompt,
            response_model=TransitLensResponse,
            image_bytes=image_bytes,
            image_mime=image_mime,
        )
        result.language = language
        result.ai_powered = True
        return result
    except GeminiUnavailableError as exc:
        raise GeminiUnavailableError(
            "This image couldn't be analyzed right now. Please try again."
        ) from exc
