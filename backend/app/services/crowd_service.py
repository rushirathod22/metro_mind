from typing import Optional

from app.schemas.transit import CrowdInsightResponse, CrowdListResponse
from app.utils.data_loader import load_json_dataset


def _score_to_category(score: int) -> str:
    if score <= 30:
        return "Low"
    if score <= 65:
        return "Moderate"
    return "High"


def get_crowd_insights(
    station: Optional[str] = None,
    time_slot: Optional[str] = None,
) -> CrowdListResponse:
    rows = load_json_dataset("crowd.json")
    all_stations = sorted({r["station_name"] for r in rows})
    all_slots = sorted({r["time_slot"] for r in rows})

    filtered = rows
    if station and station.strip().lower() not in ("", "all"):
        q = station.strip().lower()
        filtered = [
            r for r in filtered
            if q in r["station_name"].lower() or q in r["station_id"].lower()
        ]
    if time_slot and time_slot.strip().lower() not in ("", "all"):
        t = time_slot.strip().lower()
        filtered = [r for r in filtered if r["time_slot"].lower() == t]

    insights = [
        CrowdInsightResponse(
            station_id=r["station_id"],
            station=r["station_name"],
            time_slot=r["time_slot"],
            day_type=r.get("day_type", "weekday"),
            score=int(r["score"]),
            category=_score_to_category(int(r["score"])),
            explanation=r.get("explanation", "Simulated crowd estimate for the selected time window."),
            data_source="Simulated",
            simulation=True,
        )
        for r in filtered
    ]

    return CrowdListResponse(
        stations=all_stations,
        time_slots=all_slots,
        insights=insights,
        simulation=True,
    )
