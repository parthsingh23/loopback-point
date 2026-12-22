"""Protected site-operator endpoints for collection, status changes, and issue triage."""

from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, Request, status

from ..database import db_session, serialize_station, utc_now_iso
from ..schemas import (
    IssueOut,
    OperatorLoginRequest,
    OperatorSessionOut,
    OperatorStationStatusUpdate,
    OperatorStatsOut,
    StationOut,
)
from ..security import (
    check_rate_limit,
    client_ip,
    create_operator_token,
    require_operator,
    verify_operator_passcode,
)

router = APIRouter(prefix="/api/operator", tags=["operator"])


@router.post("/session", response_model=OperatorSessionOut)
def operator_login(payload: OperatorLoginRequest, request: Request) -> dict:
    # Stricter rate limit on passcode attempts
    check_rate_limit(f"op_login:{client_ip(request)}", max_requests=10, window_seconds=60)
    if not verify_operator_passcode(payload.passcode):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect operator passcode.",
        )
    token, ttl = create_operator_token()
    return {"token": token, "expires_in": ttl, "role": "operator"}


@router.get("/overview", response_model=OperatorStatsOut)
def operator_overview(_: dict = Depends(require_operator)) -> dict:
    with db_session() as conn:
        rows = conn.execute("SELECT * FROM stations").fetchall()
        stations = [serialize_station(r) for r in rows]
        open_issues = conn.execute("SELECT COUNT(*) FROM issues WHERE resolved = 0").fetchone()[0]
        total_returns = conn.execute("SELECT COUNT(*) FROM returns").fetchone()[0]

    return {
        "total_stations": len(stations),
        "open_stations": sum(1 for s in stations if s["effective_status"] in ("open", "near_full")),
        "full_stations": sum(1 for s in stations if s["effective_status"] == "full"),
        "closed_stations": sum(1 for s in stations if s["effective_status"] == "closed"),
        "open_issues": int(open_issues),
        "total_returns_logged": int(total_returns),
    }


@router.get("/issues", response_model=list[IssueOut])
def operator_list_issues(_: dict = Depends(require_operator)) -> list[dict]:
    with db_session() as conn:
        rows = conn.execute(
            """
            SELECT i.*, s.name AS station_name
            FROM issues i
            JOIN stations s ON s.id = i.station_id
            ORDER BY i.resolved ASC, i.created_at DESC
            """
        ).fetchall()
    return [
        {
            "id": str(r["id"]),
            "station_id": str(r["station_id"]),
            "station_name": str(r["station_name"]),
            "issue_type": str(r["issue_type"]),
            "note": str(r["note"]),
            "resolved": bool(r["resolved"]),
            "created_at": str(r["created_at"]),
            "resolved_at": str(r["resolved_at"]) if r["resolved_at"] else None,
        }
        for r in rows
    ]


@router.patch("/stations/{station_id}/status", response_model=StationOut)
def update_station_status(
    station_id: str,
    payload: OperatorStationStatusUpdate,
    _: dict = Depends(require_operator),
) -> dict:
    now = utc_now_iso()
    with db_session() as conn:
        row = conn.execute("SELECT * FROM stations WHERE id = ?", (station_id,)).fetchone()
        if row is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Return point not found.")

        capacity = int(row["capacity"])
        max_capacity = int(row["max_capacity"])
        if payload.status == "full":
            capacity = max_capacity
        elif payload.status == "open" and capacity >= max_capacity:
            capacity = max(0, max_capacity - 10)

        next_col = payload.next_collection or str(row["next_collection"])
        conn.execute(
            """
            UPDATE stations
            SET status = ?, capacity = ?, next_collection = ?, updated_at = ?
            WHERE id = ?
            """,
            (payload.status, capacity, next_col, now, station_id),
        )
        updated = conn.execute("SELECT * FROM stations WHERE id = ?", (station_id,)).fetchone()
    return serialize_station(updated)


@router.post("/stations/{station_id}/collect", response_model=StationOut)
def log_collection(station_id: str, _: dict = Depends(require_operator)) -> dict:
    now = utc_now_iso()
    with db_session() as conn:
        row = conn.execute("SELECT * FROM stations WHERE id = ?", (station_id,)).fetchone()
        if row is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Return point not found.")

        conn.execute(
            """
            UPDATE stations
            SET capacity = 0, status = 'open', next_collection = 'Cleared · Next tomorrow', updated_at = ?
            WHERE id = ?
            """,
            (now, station_id),
        )
        updated = conn.execute("SELECT * FROM stations WHERE id = ?", (station_id,)).fetchone()
    return serialize_station(updated)


@router.patch("/issues/{issue_id}/resolve", response_model=IssueOut)
def resolve_issue(issue_id: str, _: dict = Depends(require_operator)) -> dict:
    now = utc_now_iso()
    with db_session() as conn:
        existing = conn.execute("SELECT id FROM issues WHERE id = ?", (issue_id,)).fetchone()
        if existing is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Issue not found.")

        conn.execute(
            "UPDATE issues SET resolved = 1, resolved_at = ? WHERE id = ?",
            (now, issue_id),
        )
        row = conn.execute(
            """
            SELECT i.*, s.name AS station_name
            FROM issues i
            JOIN stations s ON s.id = i.station_id
            WHERE i.id = ?
            """,
            (issue_id,),
        ).fetchone()
    return {
        "id": str(row["id"]),
        "station_id": str(row["station_id"]),
        "station_name": str(row["station_name"]),
        "issue_type": str(row["issue_type"]),
        "note": str(row["note"]),
        "resolved": bool(row["resolved"]),
        "created_at": str(row["created_at"]),
        "resolved_at": str(row["resolved_at"]) if row["resolved_at"] else None,
    }
