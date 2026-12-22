"""Anonymous, opt-in routine reminders (no phone number, email, or login required)."""

from __future__ import annotations

import secrets

from fastapi import APIRouter, HTTPException, Response, status

from ..database import db_session, utc_now_iso
from ..schemas import ReminderCreate, ReminderOut, ReminderUpdate

router = APIRouter(prefix="/api/reminders", tags=["reminders"])


def _serialize_reminder(row) -> dict:
    return {
        "id": str(row["id"]),
        "station_id": str(row["station_id"]),
        "station_name": str(row["station_name"]),
        "trigger_label": str(row["trigger_label"]),
        "preferred_time": str(row["preferred_time"]),
        "paused": bool(row["paused"]),
        "created_at": str(row["created_at"]),
        "updated_at": str(row["updated_at"]),
    }


@router.get("", response_model=list[ReminderOut])
def list_reminders() -> list[dict]:
    with db_session() as conn:
        rows = conn.execute(
            """
            SELECT r.*, s.name AS station_name
            FROM reminders r
            JOIN stations s ON s.id = r.station_id
            ORDER BY r.updated_at DESC
            """
        ).fetchall()
    return [_serialize_reminder(r) for r in rows]


@router.post("", response_model=ReminderOut, status_code=status.HTTP_201_CREATED)
def create_reminder(payload: ReminderCreate) -> dict:
    rem_id = f"REM-{secrets.token_hex(3).upper()}"
    now = utc_now_iso()

    with db_session() as conn:
        station = conn.execute(
            "SELECT id, name FROM stations WHERE id = ?",
            (payload.station_id,),
        ).fetchone()
        if station is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Return point not found.")

        conn.execute(
            """
            INSERT INTO reminders (id, station_id, trigger_label, preferred_time, paused, created_at, updated_at)
            VALUES (?, ?, ?, ?, 0, ?, ?)
            """,
            (rem_id, payload.station_id, payload.trigger_label, payload.preferred_time, now, now),
        )

    return {
        "id": rem_id,
        "station_id": str(station["id"]),
        "station_name": str(station["name"]),
        "trigger_label": payload.trigger_label,
        "preferred_time": payload.preferred_time,
        "paused": False,
        "created_at": now,
        "updated_at": now,
    }


@router.patch("/{reminder_id}", response_model=ReminderOut)
def update_reminder(reminder_id: str, payload: ReminderUpdate) -> dict:
    now = utc_now_iso()
    with db_session() as conn:
        existing = conn.execute(
            "SELECT * FROM reminders WHERE id = ?",
            (reminder_id,),
        ).fetchone()
        if existing is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Reminder not found.")

        station_id = payload.station_id or str(existing["station_id"])
        station = conn.execute("SELECT id FROM stations WHERE id = ?", (station_id,)).fetchone()
        if station is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Return point not found.")

        trigger_label = payload.trigger_label or str(existing["trigger_label"])
        preferred_time = payload.preferred_time or str(existing["preferred_time"])
        paused = int(payload.paused) if payload.paused is not None else int(existing["paused"])

        conn.execute(
            """
            UPDATE reminders
            SET station_id = ?, trigger_label = ?, preferred_time = ?, paused = ?, updated_at = ?
            WHERE id = ?
            """,
            (station_id, trigger_label, preferred_time, paused, now, reminder_id),
        )

        row = conn.execute(
            """
            SELECT r.*, s.name AS station_name
            FROM reminders r
            JOIN stations s ON s.id = r.station_id
            WHERE r.id = ?
            """,
            (reminder_id,),
        ).fetchone()
    return _serialize_reminder(row)


@router.delete("/{reminder_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_reminder(reminder_id: str) -> Response:
    with db_session() as conn:
        cur = conn.execute("DELETE FROM reminders WHERE id = ?", (reminder_id,))
    if cur.rowcount == 0:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Reminder not found.")
    return Response(status_code=status.HTTP_204_NO_CONTENT)
