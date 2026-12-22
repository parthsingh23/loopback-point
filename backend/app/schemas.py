"""Strict Pydantic v2 schemas for API request validation and responses."""

from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator

StationStatus = Literal["open", "full", "closed"]
EffectiveStatus = Literal["open", "near_full", "full", "closed"]
ContainerType = Literal["bowl", "cup", "crate", "single_use", "unrinsed"]
IssueType = Literal["bin_full", "closed_early", "signage_unclear", "other"]
ReminderTrigger = Literal[
    "Next grocery trip",
    "Tomorrow morning",
    "Weekend errand",
    "Custom time",
]


class StrictModel(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)


class StationOut(BaseModel):
    id: str
    name: str
    location: str
    distance_label: str
    distance_meters: int
    route_tag: str
    on_route: bool
    hours: str
    capacity: int
    max_capacity: int
    capacity_pct: int
    status: StationStatus
    effective_status: EffectiveStatus
    operator_name: str
    operator_phone: str
    next_collection: str
    accepted_types: list[str]
    updated_at: str


class ReturnCreate(StrictModel):
    container_type: ContainerType
    is_empty_and_rinsed: bool
    lid_included: bool
    label_visible: bool


class ReturnOutcome(BaseModel):
    accepted: bool
    outcome_type: Literal["success", "rejected_item", "prep_incomplete", "station_full", "station_closed"]
    message: str
    reference_code: str | None = None
    station: StationOut
    alternate_station: StationOut | None = None


class IssueCreate(StrictModel):
    station_id: str = Field(..., min_length=2, max_length=64, pattern=r"^[a-z0-9-]+$")
    issue_type: IssueType
    note: str = Field(default="", max_length=280)


class IssueOut(BaseModel):
    id: str
    station_id: str
    station_name: str
    issue_type: IssueType
    note: str
    resolved: bool
    created_at: str
    resolved_at: str | None = None


class ReminderCreate(StrictModel):
    station_id: str = Field(..., min_length=2, max_length=64, pattern=r"^[a-z0-9-]+$")
    trigger_label: ReminderTrigger
    preferred_time: str = Field(..., pattern=r"^([01]\d|2[0-3]):[0-5]\d$")


class ReminderUpdate(StrictModel):
    station_id: str | None = Field(default=None, min_length=2, max_length=64, pattern=r"^[a-z0-9-]+$")
    trigger_label: ReminderTrigger | None = None
    preferred_time: str | None = Field(default=None, pattern=r"^([01]\d|2[0-3]):[0-5]\d$")
    paused: bool | None = None


class ReminderOut(BaseModel):
    id: str
    station_id: str
    station_name: str
    trigger_label: str
    preferred_time: str
    paused: bool
    created_at: str
    updated_at: str


class OperatorLoginRequest(StrictModel):
    passcode: str = Field(..., min_length=4, max_length=128)


class OperatorSessionOut(BaseModel):
    token: str
    expires_in: int
    role: Literal["operator"] = "operator"


class OperatorStationStatusUpdate(StrictModel):
    status: StationStatus
    next_collection: str | None = Field(default=None, min_length=2, max_length=80)

    @field_validator("next_collection")
    @classmethod
    def no_control_chars(cls, v: str | None) -> str | None:
        if v is not None and any(ord(ch) < 32 for ch in v):
            raise ValueError("Invalid characters in next_collection.")
        return v


class OperatorStatsOut(BaseModel):
    total_stations: int
    open_stations: int
    full_stations: int
    closed_stations: int
    open_issues: int
    total_returns_logged: int
