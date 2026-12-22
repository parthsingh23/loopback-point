"""SQLite persistence layer using parameterized queries only."""

from __future__ import annotations

import json
import sqlite3
from collections.abc import Generator
from contextlib import contextmanager
from datetime import datetime, timezone
from pathlib import Path

from .config import settings

SEED_STATIONS = [
    {
        "id": "central-market",
        "name": "Central Market Grocery",
        "location": "Main entrance, beside checkout counter",
        "distance_label": "2 min walk",
        "distance_meters": 160,
        "route_tag": "Grocery route",
        "on_route": 1,
        "hours": "07:00 – 22:00",
        "capacity": 22,
        "max_capacity": 40,
        "status": "open",
        "operator_name": "FreshMart Store Desk",
        "operator_phone": "+91 98300 00112",
        "next_collection": "Today, 18:30",
        "accepted_types": ["bowl", "cup", "crate"],
    },
    {
        "id": "campus-north",
        "name": "Campus North Gate",
        "location": "Covered walkway beside security booth",
        "distance_label": "4 min walk",
        "distance_meters": 310,
        "route_tag": "Campus route",
        "on_route": 1,
        "hours": "06:30 – 21:30",
        "capacity": 34,
        "max_capacity": 40,
        "status": "open",
        "operator_name": "Campus Green Desk",
        "operator_phone": "+91 98300 00245",
        "next_collection": "Today, 17:00",
        "accepted_types": ["bowl", "cup"],
    },
    {
        "id": "metro-plaza",
        "name": "Metro Plaza Exit",
        "location": "East ramp, next to bicycle rack",
        "distance_label": "5 min walk",
        "distance_meters": 420,
        "route_tag": "Transit hub",
        "on_route": 0,
        "hours": "06:00 – 23:00",
        "capacity": 40,
        "max_capacity": 40,
        "status": "full",
        "operator_name": "Transit Partner Kiosk",
        "operator_phone": "+91 98300 00389",
        "next_collection": "Today, 19:15",
        "accepted_types": ["bowl", "cup", "crate"],
    },
    {
        "id": "hostel-b",
        "name": "Hostel Block B Lobby",
        "location": "Ground floor beside water station",
        "distance_label": "7 min walk",
        "distance_meters": 540,
        "route_tag": "Residential",
        "on_route": 0,
        "hours": "08:00 – 20:00",
        "capacity": 14,
        "max_capacity": 30,
        "status": "closed",
        "operator_name": "Hostel Warden Office",
        "operator_phone": "+91 98300 00417",
        "next_collection": "Tomorrow, 09:00",
        "accepted_types": ["bowl", "cup"],
    },
]

SEED_ISSUES = [
    {
        "id": "ISS-101",
        "station_id": "metro-plaza",
        "issue_type": "bin_full",
        "note": "Top return slot is completely full. Redirected to Central Market Grocery.",
        "resolved": 0,
    }
]


def utc_now_iso() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


def get_connection(db_path: Path | None = None) -> sqlite3.Connection:
    target = db_path or settings.db_path
    target.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(str(target), timeout=10.0, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON;")
    conn.execute("PRAGMA journal_mode = WAL;")
    return conn


@contextmanager
def db_session() -> Generator[sqlite3.Connection, None, None]:
    conn = get_connection()
    try:
        yield conn
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


def init_db() -> None:
    """Create schema and seed pilot data if empty."""
    with db_session() as conn:
        conn.executescript(
            """
            CREATE TABLE IF NOT EXISTS stations (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                location TEXT NOT NULL,
                distance_label TEXT NOT NULL,
                distance_meters INTEGER NOT NULL CHECK (distance_meters >= 0),
                route_tag TEXT NOT NULL,
                on_route INTEGER NOT NULL CHECK (on_route IN (0, 1)),
                hours TEXT NOT NULL,
                capacity INTEGER NOT NULL CHECK (capacity >= 0),
                max_capacity INTEGER NOT NULL CHECK (max_capacity > 0),
                status TEXT NOT NULL CHECK (status IN ('open', 'full', 'closed')),
                operator_name TEXT NOT NULL,
                operator_phone TEXT NOT NULL,
                next_collection TEXT NOT NULL,
                accepted_types TEXT NOT NULL,
                updated_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS returns (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                reference_code TEXT NOT NULL UNIQUE,
                station_id TEXT NOT NULL REFERENCES stations(id) ON DELETE CASCADE,
                container_type TEXT NOT NULL,
                created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS issues (
                id TEXT PRIMARY KEY,
                station_id TEXT NOT NULL REFERENCES stations(id) ON DELETE CASCADE,
                issue_type TEXT NOT NULL,
                note TEXT NOT NULL,
                resolved INTEGER NOT NULL DEFAULT 0 CHECK (resolved IN (0, 1)),
                created_at TEXT NOT NULL,
                resolved_at TEXT
            );

            CREATE TABLE IF NOT EXISTS reminders (
                id TEXT PRIMARY KEY,
                station_id TEXT NOT NULL REFERENCES stations(id) ON DELETE CASCADE,
                trigger_label TEXT NOT NULL,
                preferred_time TEXT NOT NULL,
                paused INTEGER NOT NULL DEFAULT 0 CHECK (paused IN (0, 1)),
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL
            );
            """
        )

        count = conn.execute("SELECT COUNT(*) FROM stations").fetchone()[0]
        if count == 0:
            now = utc_now_iso()
            for st in SEED_STATIONS:
                conn.execute(
                    """
                    INSERT INTO stations (
                        id, name, location, distance_label, distance_meters,
                        route_tag, on_route, hours, capacity, max_capacity,
                        status, operator_name, operator_phone, next_collection,
                        accepted_types, updated_at
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                    """,
                    (
                        st["id"],
                        st["name"],
                        st["location"],
                        st["distance_label"],
                        st["distance_meters"],
                        st["route_tag"],
                        st["on_route"],
                        st["hours"],
                        st["capacity"],
                        st["max_capacity"],
                        st["status"],
                        st["operator_name"],
                        st["operator_phone"],
                        st["next_collection"],
                        json.dumps(st["accepted_types"]),
                        now,
                    ),
                )

            for iss in SEED_ISSUES:
                conn.execute(
                    """
                    INSERT INTO issues (id, station_id, issue_type, note, resolved, created_at)
                    VALUES (?, ?, ?, ?, ?, ?)
                    """,
                    (iss["id"], iss["station_id"], iss["issue_type"], iss["note"], iss["resolved"], now),
                )


def serialize_station(row: sqlite3.Row) -> dict:
    capacity = int(row["capacity"])
    max_capacity = int(row["max_capacity"])
    raw_status = str(row["status"])
    pct = min(100, round((capacity / max_capacity) * 100)) if max_capacity > 0 else 0

    if raw_status == "closed":
        effective = "closed"
    elif raw_status == "full" or capacity >= max_capacity:
        effective = "full"
    elif pct >= 80:
        effective = "near_full"
    else:
        effective = "open"

    return {
        "id": str(row["id"]),
        "name": str(row["name"]),
        "location": str(row["location"]),
        "distance_label": str(row["distance_label"]),
        "distance_meters": int(row["distance_meters"]),
        "route_tag": str(row["route_tag"]),
        "on_route": bool(row["on_route"]),
        "hours": str(row["hours"]),
        "capacity": capacity,
        "max_capacity": max_capacity,
        "capacity_pct": pct,
        "status": raw_status,
        "effective_status": effective,
        "operator_name": str(row["operator_name"]),
        "operator_phone": str(row["operator_phone"]),
        "next_collection": str(row["next_collection"]),
        "accepted_types": json.loads(row["accepted_types"]),
        "updated_at": str(row["updated_at"]),
    }
