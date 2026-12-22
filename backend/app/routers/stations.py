"""Public endpoints for discovering stations and completing container returns."""

from __future__ import annotations

import secrets
from typing import Literal

from fastapi import APIRouter, HTTPException, Query, Request, status

from ..database import db_session, serialize_station, utc_now_iso
from ..schemas import ReturnCreate, ReturnOutcome, StationOut
from ..security import check_rate_limit, client_ip

router = APIRouter(prefix="/api/stations", tags=["stations"])


def _find_nearest_open(conn, exclude_id: str) -> dict | None:
    rows = conn.execute(
        """
        SELECT * FROM stations
        WHERE id != ? AND status = 'open' AND capacity < max_capacity
        ORDER BY distance_meters ASC
        LIMIT 1
        """,
        (exclude_id,),
    ).fetchall()
    return serialize_station(rows[0]) if rows else None


@router.get("", response_model=list[StationOut])
def list_stations(
    filter_by: Literal["all", "open", "route"] = Query(default="all", alias="filter"),
) -> list[dict]:
    with db_session() as conn:
        rows = conn.execute("SELECT * FROM stations ORDER BY distance_meters ASC").fetchall()
    stations = [serialize_station(r) for r in rows]
    if filter_by == "open":
        return [s for s in stations if s["effective_status"] in ("open", "near_full")]
    if filter_by == "route":
        return [s for s in stations if s["on_route"]]
    return stations


@router.get("/{station_id}", response_model=StationOut)
def get_station(station_id: str) -> dict:
    with db_session() as conn:
        row = conn.execute("SELECT * FROM stations WHERE id = ?", (station_id,)).fetchone()
    if row is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Return point not found.")
    return serialize_station(row)


@router.get("/{station_id}/alternate", response_model=StationOut | None)
def get_alternate_station(station_id: str) -> dict | None:
    with db_session() as conn:
        exists = conn.execute("SELECT id FROM stations WHERE id = ?", (station_id,)).fetchone()
        if exists is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Return point not found.")
        return _find_nearest_open(conn, station_id)


@router.post("/{station_id}/returns", response_model=ReturnOutcome)
def submit_return(station_id: str, payload: ReturnCreate, request: Request) -> dict:
    check_rate_limit(f"return:{client_ip(request)}", max_requests=30, window_seconds=60)

    with db_session() as conn:
        row = conn.execute("SELECT * FROM stations WHERE id = ?", (station_id,)).fetchone()
        if row is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Return point not found.")

        station = serialize_station(row)

        # Unexpected state 1: Station closed
        if station["effective_status"] == "closed":
            return {
                "accepted": False,
                "outcome_type": "station_closed",
                "message": "This return point is temporarily closed. Do not leave containers outside.",
                "station": station,
                "alternate_station": _find_nearest_open(conn, station_id),
            }

        # Unexpected state 2: Station full
        if station["effective_status"] == "full":
            return {
                "accepted": False,
                "outcome_type": "station_full",
                "message": "This return point is full right now. Please use the nearest open alternate point.",
                "station": station,
                "alternate_station": _find_nearest_open(conn, station_id),
            }

        # Unexpected state 3: Unaccepted or un-rinsed container
        if payload.container_type in ("single_use", "unrinsed"):
            reason = (
                "Only stamped LoopBack reusable containers are accepted here. Place disposable packaging in regular recycling or waste."
                if payload.container_type == "single_use"
                else "Please empty and lightly rinse your container before returning it so the bin stays hygienic."
            )
            return {
                "accepted": False,
                "outcome_type": "rejected_item",
                "message": reason,
                "station": station,
                "alternate_station": None,
            }

        if payload.container_type not in station["accepted_types"]:
            return {
                "accepted": False,
                "outcome_type": "rejected_item",
                "message": f"This station does not accept '{payload.container_type}' containers. Check the nearest alternate point.",
                "station": station,
                "alternate_station": _find_nearest_open(conn, station_id),
            }

        if not (payload.is_empty_and_rinsed and payload.lid_included and payload.label_visible):
            return {
                "accepted": False,
                "outcome_type": "prep_incomplete",
                "message": "Complete all three preparation checks before dropping off your container.",
                "station": station,
                "alternate_station": None,
            }

        now = utc_now_iso()
        new_capacity = min(station["max_capacity"], station["capacity"] + 1)
        new_status = "full" if new_capacity >= station["max_capacity"] else "open"
        ref_code = f"LB-{secrets.token_hex(2).upper()}{secrets.randbelow(90) + 10}"

        conn.execute(
            """
            UPDATE stations
            SET capacity = ?, status = ?, updated_at = ?
            WHERE id = ?
            """,
            (new_capacity, new_status, now, station_id),
        )
        conn.execute(
            """
            INSERT INTO returns (reference_code, station_id, container_type, created_at)
            VALUES (?, ?, ?, ?)
            """,
            (ref_code, station_id, payload.container_type, now),
        )

        updated_row = conn.execute("SELECT * FROM stations WHERE id = ?", (station_id,)).fetchone()
        return {
            "accepted": True,
            "outcome_type": "success",
            "message": "Return accepted and logged. Continue your trip without carrying the empty container.",
            "reference_code": ref_code,
            "station": serialize_station(updated_row),
            "alternate_station": None,
        }
