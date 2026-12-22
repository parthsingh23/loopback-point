"""Public issue reporting endpoint so users can flag full, closed, or damaged stations."""

from __future__ import annotations

import secrets

from fastapi import APIRouter, HTTPException, Request, status

from ..database import db_session, utc_now_iso
from ..schemas import IssueCreate, IssueOut
from ..security import check_rate_limit, client_ip

router = APIRouter(prefix="/api/issues", tags=["issues"])


@router.post("", response_model=IssueOut, status_code=status.HTTP_201_CREATED)
def report_issue(payload: IssueCreate, request: Request) -> dict:
    check_rate_limit(f"issue:{client_ip(request)}", max_requests=15, window_seconds=60)

    issue_id = f"ISS-{secrets.randbelow(899) + 100}{secrets.token_hex(1).upper()}"
    now = utc_now_iso()
    note = payload.note if payload.note else "Reported by a user during a return attempt."

    with db_session() as conn:
        station_row = conn.execute(
            "SELECT id, name FROM stations WHERE id = ?",
            (payload.station_id,),
        ).fetchone()
        if station_row is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Return point not found.")

        conn.execute(
            """
            INSERT INTO issues (id, station_id, issue_type, note, resolved, created_at)
            VALUES (?, ?, ?, ?, 0, ?)
            """,
            (issue_id, payload.station_id, payload.issue_type, note, now),
        )

    return {
        "id": issue_id,
        "station_id": str(station_row["id"]),
        "station_name": str(station_row["name"]),
        "issue_type": payload.issue_type,
        "note": note,
        "resolved": False,
        "created_at": now,
        "resolved_at": None,
    }
