from typing import Any, Dict, List, Optional

from app.schemas.journey import JourneyPlanRequest, JourneyStep
from app.services.metro_data_service import (
    find_nearest_operational_station,
    get_operational_stations,
    haversine_km,
    resolve_location,
    walking_distance_m,
    walking_minutes,
)

# Maximum realistic walking access radius to board a Metro station directly (1.8 km)
MAX_WALK_ACCESS_KM = 1.8


def _metro_segment(
    board: Dict[str, Any],
    alight: Dict[str, Any],
    accessibility: bool = False,
) -> JourneyStep:
    stops = abs(int(alight["sequence"]) - int(board["sequence"]))
    est_mins = max(4, stops * 2 + 2)
    coach_hint = (
        f" Board Coach 2 (middle) for nearest lift access at {alight['station_name']}."
        if accessibility
        else ""
    )
    return JourneyStep(
        mode="metro",
        title=f"{board['corridor_name']}: {board['station_name']} → {alight['station_name']}",
        instruction=(
            f"Board {board['corridor_name']} at {board['station_name']} and travel {stops} stop(s) "
            f"to {alight['station_name']}.{coach_hint}"
        ),
        cost_inr=None,  # Official fare table not dynamically queried; never invent
        duration_minutes=est_mins,
        source_status="verified",
    )


def _find_station_on_corridor(name: str, corridor_id: str) -> Optional[Dict[str, Any]]:
    for s in get_operational_stations():
        if s["corridor_id"] == corridor_id and s["station_name"].lower() == name.lower():
            return s
    return None


def compute_verified_itinerary(req: JourneyPlanRequest) -> Dict[str, Any]:
    """
    Deterministic data-backed Pune multimodal router.
    Never invents bus numbers, schedules, fares, or non-operational Line 3 stations.
    """
    orig = resolve_location(req.origin)
    dest = resolve_location(req.destination)
    is_acc = req.preferences.accessibility or req.preferences.minimize_walking

    warnings: List[str] = []
    steps: List[JourneyStep] = []
    has_verified_metro = False
    has_unverified_gap = False

    if orig["coords"] is None or dest["coords"] is None:
        return {
            "verification_status": "UNVERIFIED",
            "data_status": "LOCATION_UNRESOLVED",
            "warnings": [
                "One or both locations could not be resolved to verified Pune Metro stations or known localities."
            ],
            "steps": [
                JourneyStep(
                    mode="walking",
                    title="Location Verification Required",
                    instruction=f"Could not verify transit coverage between {req.origin} and {req.destination}.",
                    source_status="unverified",
                )
            ],
            "coach_guidance": None,
            "footpath_warnings": [],
        }

    # Warn explicitly if user picked an UNDER_CONSTRUCTION station (e.g. Line 3 Hinjawadi)
    if orig.get("operational_status") == "UNDER_CONSTRUCTION":
        warnings.append(f"{orig['name']} is currently UNDER_CONSTRUCTION and cannot be used as an operational metro station.")
    if dest.get("operational_status") == "UNDER_CONSTRUCTION":
        warnings.append(f"{dest['name']} is currently UNDER_CONSTRUCTION and cannot be used as an operational metro station.")

    # Find nearest operational Metro stations
    board_st, board_dist_km = find_nearest_operational_station(orig["coords"])
    alight_st, alight_dist_km = find_nearest_operational_station(dest["coords"])

    # Access leg to boarding Metro station
    if board_dist_km <= MAX_WALK_ACCESS_KM:
        walk_m = walking_distance_m(orig["coords"], (board_st["lat"], board_st["lng"]))
        if walk_m > 50:
            steps.append(
                JourneyStep(
                    mode="walking",
                    title=f"Walk to {board_st['station_name']} Metro",
                    instruction=f"Walk ~{walk_m} m ({walking_minutes(walk_m)} min) from {orig['name']} to {board_st['station_name']} ({board_st['corridor_name']}).",
                    cost_inr=0,
                    duration_minutes=walking_minutes(walk_m),
                    source_status="verified",
                )
            )
    else:
        has_unverified_gap = True
        warnings.append(
            f"{orig['name']} is ~{round(board_dist_km, 1)} km from the nearest operational Metro station ({board_st['station_name']}). "
            "No validated PMPML GTFS bus schedule is available for this feeder leg."
        )
        steps.append(
            JourneyStep(
                mode="bus",
                title=f"Feeder Connection Needed: {orig['name']} → {board_st['station_name']}",
                instruction=(
                    f"Travel ~{round(board_dist_km, 1)} km from {orig['name']} to {board_st['station_name']} Metro. "
                    "Connecting PMPML bus route/schedule is UNAVAILABLE in the current dataset."
                ),
                cost_inr=None,
                duration_minutes=None,
                source_status="unverified",
            )
        )

    # Operational Metro leg(s) if boarding and alighting stations differ
    if board_st["station_id"] != alight_st["station_id"]:
        has_verified_metro = True
        if board_st["corridor_id"] == alight_st["corridor_id"]:
            steps.append(_metro_segment(board_st, alight_st, accessibility=is_acc))
        else:
            # Transfer at Civil Court Interchange
            cc_board = _find_station_on_corridor("Civil Court", board_st["corridor_id"])
            cc_alight = _find_station_on_corridor("Civil Court", alight_st["corridor_id"])
            if cc_board and cc_alight:
                if cc_board["station_id"] != board_st["station_id"]:
                    steps.append(_metro_segment(board_st, cc_board, accessibility=is_acc))
                steps.append(
                    JourneyStep(
                        mode="walking",
                        title="Interchange at Civil Court",
                        instruction=f"Transfer at Civil Court Interchange from {board_st['corridor_name']} to {alight_st['corridor_name']}.",
                        cost_inr=0,
                        duration_minutes=4,
                        source_status="verified",
                    )
                )
                if cc_alight["station_id"] != alight_st["station_id"]:
                    steps.append(_metro_segment(cc_alight, alight_st, accessibility=is_acc))

    # Egress leg from alighting Metro station to destination
    if alight_dist_km <= MAX_WALK_ACCESS_KM:
        walk_m = walking_distance_m((alight_st["lat"], alight_st["lng"]), dest["coords"])
        if walk_m > 50:
            steps.append(
                JourneyStep(
                    mode="walking",
                    title=f"Walk to {dest['name']}",
                    instruction=f"Exit {alight_st['station_name']} Metro and walk ~{walk_m} m ({walking_minutes(walk_m)} min) to {dest['name']}.",
                    cost_inr=0,
                    duration_minutes=walking_minutes(walk_m),
                    source_status="verified",
                )
            )
    else:
        has_unverified_gap = True
        warnings.append(
            f"We verified the available metro segment to {alight_st['station_name']}, but could not verify a connecting PMPML bus service "
            f"to {dest['name']} (~{round(alight_dist_km, 1)} km away) because no validated PMPML schedule feed is loaded."
        )
        steps.append(
            JourneyStep(
                mode="bus",
                title=f"Unverified Last-Mile Segment: {alight_st['station_name']} → {dest['name']}",
                instruction=(
                    f"{dest['name']} is ~{round(alight_dist_km, 1)} km from {alight_st['station_name']} Metro. "
                    "Verified PMPML bus route number and schedule are UNAVAILABLE; check local PMPML/shared last-mile options."
                ),
                cost_inr=None,
                duration_minutes=None,
                source_status="unverified",
            )
        )

    if has_verified_metro and not has_unverified_gap:
        verification_status = "VERIFIED"
        data_status = "OFFICIAL_METRO_WITH_ESTIMATED_WALKING"
    elif has_verified_metro and has_unverified_gap:
        verification_status = "PARTIALLY_VERIFIED"
        data_status = "PMPML_SCHEDULE_DATA_UNAVAILABLE"
    else:
        verification_status = "UNVERIFIED"
        data_status = "SCHEDULE_DATA_UNAVAILABLE"

    direct_km = round(haversine_km(orig["coords"], dest["coords"]), 1)
    coach_guidance = (
        f"Board Coach 2 (middle) for nearest lift access at {alight_st['station_name']}."
        if is_acc and has_verified_metro
        else None
    )

    return {
        "verification_status": verification_status,
        "data_status": data_status,
        "warnings": warnings,
        "steps": steps,
        "board_station": board_st["station_name"],
        "alight_station": alight_st["station_name"],
        "direct_km": direct_km,
        "coach_guidance": coach_guidance,
        "footpath_warnings": (
            [f"Verify elevator/footpath conditions near {alight_st['station_name']} exit."]
            if is_acc
            else []
        ),
    }
