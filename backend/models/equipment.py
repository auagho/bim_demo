from __future__ import annotations

from enum import Enum
from pydantic import BaseModel


class EquipmentCommand(str, Enum):
    START = "START"
    STOP = "STOP"
    SET_TEMP = "SET_TEMP"
    SET_SPEED = "SET_SPEED"


class EquipmentMapping(BaseModel):
    express_id: int
    ifc_type: str
    name: str
    ems_tag: str
    floor: str
    equipment_type: str


class EquipmentStatus(BaseModel):
    tag: str
    name: str
    equipment_type: str
    floor: str
    running: bool
    supply_temp: float | None = None
    return_temp: float | None = None
    set_temp: float | None = None
    power_kw: float
    alarm: bool
    alarm_message: str | None = None


class CommandRequest(BaseModel):
    command: EquipmentCommand
    value: float | None = None


class CommandResponse(BaseModel):
    success: bool
    tag: str
    command: EquipmentCommand
    message: str


class CommandHistory(BaseModel):
    timestamp: str
    tag: str
    command: EquipmentCommand
    value: float | None = None
    success: bool
    message: str


class MappingEntry(BaseModel):
    express_id: int
    ifc_type: str
    name: str
    ems_tag: str
    floor: str
    equipment_type: str


class MappingUpdate(BaseModel):
    mappings: list[MappingEntry]
