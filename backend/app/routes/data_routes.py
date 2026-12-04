from fastapi import APIRouter

from app.services.metro_data_service import (
    get_all_stations,
    get_data_sources,
    get_operational_stations,
)

router = APIRouter(tags=["Transport Data"])


@router.get("/stations")
def list_stations() -> dict:
    all_st = get_all_stations()
    return {
        "total": len(all_st),
        "operational_count": len(get_operational_stations()),
        "stations": all_st,
    }


@router.get("/data/sources")
def list_data_sources() -> dict:
    sources = get_data_sources()
    return {"sources": sources}


@router.get("/data/coverage")
def get_data_coverage() -> dict:
    return {
        "city": "Pune, Maharashtra, India",
        "modes": {
            "metro": {
                "status": "OFFICIAL_SOURCE",
                "corridors": [
                    "Line 1 (Purple Line: PCMC - Swargate)",
                    "Line 2 (Aqua Line: Vanaz - Ramwadi)",
                    "Line 3 (Pink Line: Maan - District Court, 17 of 23 stations operational since 4 Nov 2026)",
                ],
                "interchange": "District Court / Civil Court (Lines 1, 2, and 3)",
                "schedule_feed": "UNAVAILABLE (static station sequence; timetable & fares not imported)",
            },
            "pmpml_bus": {
                "status": "UNAVAILABLE",
                "reason": "No validated official PMPML GTFS feed is imported.",
            },
            "walking": {
                "status": "ESTIMATED",
                "method": "Coordinate-based pedestrian distance estimate (1.3x detour factor)",
            },
        },
    }
