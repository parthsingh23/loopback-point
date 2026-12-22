"""API and security tests for the LoopBack Point FastAPI backend."""

from __future__ import annotations

from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from app import config, database
from app.main import app


@pytest.fixture()
def client(tmp_path: Path, monkeypatch: pytest.MonkeyPatch):
    db_file = tmp_path / "test_loopback.db"
    monkeypatch.setattr(config.settings, "db_path", db_file)
    monkeypatch.setattr(config.settings, "operator_passcode", "test-pass-1234")
    monkeypatch.setattr(config.settings, "token_secret", "a-very-long-test-signing-secret-key-0123456789")
    database.init_db()
    with TestClient(app) as tc:
        yield tc


def _get_operator_headers(client: TestClient) -> dict[str, str]:
    res = client.post("/api/operator/session", json={"passcode": "test-pass-1234"})
    assert res.status_code == 200
    token = res.json()["token"]
    return {"Authorization": f"Bearer {token}"}


def test_health_and_security_headers(client: TestClient):
    res = client.get("/api/health")
    assert res.status_code == 200
    assert res.json()["status"] == "ok"
    assert res.headers.get("X-Content-Type-Options") == "nosniff"
    assert res.headers.get("X-Frame-Options") == "DENY"
    assert res.headers.get("Cache-Control") == "no-store"


def test_list_and_filter_stations(client: TestClient):
    all_res = client.get("/api/stations")
    assert all_res.status_code == 200
    assert len(all_res.json()) == 4

    open_res = client.get("/api/stations?filter=open")
    assert open_res.status_code == 200
    assert all(s["effective_status"] in ("open", "near_full") for s in open_res.json())


def test_return_happy_path_updates_capacity(client: TestClient):
    before = client.get("/api/stations/central-market").json()
    res = client.post(
        "/api/stations/central-market/returns",
        json={
            "container_type": "bowl",
            "is_empty_and_rinsed": True,
            "lid_included": True,
            "label_visible": True,
        },
    )
    assert res.status_code == 200
    data = res.json()
    assert data["accepted"] is True
    assert data["outcome_type"] == "success"
    assert data["reference_code"].startswith("LB-")
    assert data["station"]["capacity"] == before["capacity"] + 1


def test_return_unexpected_states(client: TestClient):
    # Full station returns alternate open station
    full_res = client.post(
        "/api/stations/metro-plaza/returns",
        json={
            "container_type": "bowl",
            "is_empty_and_rinsed": True,
            "lid_included": True,
            "label_visible": True,
        },
    )
    assert full_res.status_code == 200
    full_data = full_res.json()
    assert full_data["accepted"] is False
    assert full_data["outcome_type"] == "station_full"
    assert full_data["alternate_station"] is not None
    assert full_data["alternate_station"]["id"] != "metro-plaza"

    # Unaccepted container blocked
    bad_item = client.post(
        "/api/stations/central-market/returns",
        json={
            "container_type": "single_use",
            "is_empty_and_rinsed": True,
            "lid_included": True,
            "label_visible": True,
        },
    )
    assert bad_item.status_code == 200
    assert bad_item.json()["accepted"] is False
    assert bad_item.json()["outcome_type"] == "rejected_item"

    # Incomplete prep blocked
    bad_prep = client.post(
        "/api/stations/central-market/returns",
        json={
            "container_type": "cup",
            "is_empty_and_rinsed": False,
            "lid_included": True,
            "label_visible": True,
        },
    )
    assert bad_prep.status_code == 200
    assert bad_prep.json()["outcome_type"] == "prep_incomplete"


def test_strict_validation_rejects_unknown_fields(client: TestClient):
    res = client.post(
        "/api/issues",
        json={
            "station_id": "metro-plaza",
            "issue_type": "bin_full",
            "note": "Test note",
            "unexpected_field": "blocked",
        },
    )
    assert res.status_code == 422


def test_operator_auth_and_end_to_end_issue_and_collection(client: TestClient):
    # Unauthenticated request rejected
    unauth = client.get("/api/operator/overview")
    assert unauth.status_code == 401

    # Wrong passcode rejected
    bad_login = client.post("/api/operator/session", json={"passcode": "wrong-pass"})
    assert bad_login.status_code == 401

    headers = _get_operator_headers(client)

    # User reports an issue
    issue_res = client.post(
        "/api/issues",
        json={
            "station_id": "metro-plaza",
            "issue_type": "bin_full",
            "note": "Slot jammed during morning rush",
        },
    )
    assert issue_res.status_code == 201
    issue_id = issue_res.json()["id"]

    # Operator sees and resolves the issue
    issues_list = client.get("/api/operator/issues", headers=headers).json()
    assert any(i["id"] == issue_id for i in issues_list)

    resolved = client.patch(f"/api/operator/issues/{issue_id}/resolve", headers=headers)
    assert resolved.status_code == 200
    assert resolved.json()["resolved"] is True

    # Operator empties full station -> becomes open at 0 capacity
    collected = client.post("/api/operator/stations/metro-plaza/collect", headers=headers)
    assert collected.status_code == 200
    assert collected.json()["capacity"] == 0
    assert collected.json()["effective_status"] == "open"


def test_reminder_lifecycle(client: TestClient):
    created = client.post(
        "/api/reminders",
        json={
            "station_id": "central-market",
            "trigger_label": "Next grocery trip",
            "preferred_time": "18:30",
        },
    )
    assert created.status_code == 201
    rem_id = created.json()["id"]

    paused = client.patch(f"/api/reminders/{rem_id}", json={"paused": True})
    assert paused.status_code == 200
    assert paused.json()["paused"] is True

    deleted = client.delete(f"/api/reminders/{rem_id}")
    assert deleted.status_code == 204
