from __future__ import annotations

import math
import random
import time

from models.equipment import EquipmentStatus

_equipment_state: dict[str, dict] = {}


def _base_temp() -> float:
    hour = time.localtime().tm_hour
    return 20.0 + 3.0 * math.sin((hour - 6) * math.pi / 12)


def _noise(amplitude: float = 1.0) -> float:
    return random.uniform(-amplitude, amplitude)


def init_equipment_state(tag: str, eq_type: str) -> dict:
    if tag in _equipment_state:
        return _equipment_state[tag]
    state = {
        "running": True,
        "set_temp": 22.0,
        "alarm": False,
        "alarm_message": None,
    }
    _equipment_state[tag] = state
    return state


def get_state(tag: str) -> dict:
    if tag not in _equipment_state:
        return {"running": True, "set_temp": 22.0, "alarm": False, "alarm_message": None}
    return _equipment_state[tag]


def set_running(tag: str, running: bool) -> None:
    if tag not in _equipment_state:
        init_equipment_state(tag, "OTHER")
    _equipment_state[tag]["running"] = running


def set_temp(tag: str, temp: float) -> None:
    if tag not in _equipment_state:
        init_equipment_state(tag, "OTHER")
    _equipment_state[tag]["set_temp"] = temp


def generate_status(
    tag: str,
    name: str,
    equipment_type: str,
    floor: str,
) -> EquipmentStatus:
    state = get_state(tag)
    running = state["running"]
    set_temp_val = state.get("set_temp", 22.0)

    if not running:
        return EquipmentStatus(
            tag=tag, name=name, equipment_type=equipment_type, floor=floor,
            running=False, supply_temp=None, return_temp=None,
            set_temp=set_temp_val, power_kw=0.0, alarm=False, alarm_message=None,
        )

    base = _base_temp()
    alarm = random.random() < 0.05
    alarm_msg = None
    et = equipment_type.upper()

    if et == "AHU":
        supply_temp = round(set_temp_val - 5.0 + _noise(1.5), 1)
        return_temp = round(base + _noise(1.0), 1)
        power = round(random.uniform(5.0, 15.0) + _noise(1.0), 1)
        if alarm: alarm_msg = "급기온도 이상"
    elif et == "CHILLER":
        supply_temp = round(7.0 + _noise(1.0), 1)
        return_temp = round(12.0 + _noise(1.0), 1)
        power = round(random.uniform(50.0, 120.0) + _noise(5.0), 1)
        if alarm: alarm_msg = "냉수 출구 온도 이상"
    elif et == "PUMP":
        supply_temp = None
        return_temp = None
        power = round(random.uniform(2.0, 8.0) + _noise(0.5), 1)
        if alarm: alarm_msg = "진동 이상"
    elif et == "BOILER":
        supply_temp = round(60.0 + _noise(3.0), 1)
        return_temp = round(45.0 + _noise(2.0), 1)
        power = round(random.uniform(30.0, 80.0) + _noise(3.0), 1)
        if alarm: alarm_msg = "배기 온도 이상"
    elif et in ("PIPE", "FITTING", "VALVE"):
        supply_temp = round(base + _noise(2.0), 1)
        return_temp = None
        power = round(random.uniform(0.0, 0.5), 2)
        if alarm: alarm_msg = "누수 감지"
    elif et == "TERMINAL":
        supply_temp = round(set_temp_val - 3.0 + _noise(1.0), 1)
        return_temp = round(base + _noise(0.5), 1)
        power = round(random.uniform(0.1, 2.0) + _noise(0.2), 1)
        if alarm: alarm_msg = "풍량 이상"
    elif et == "FAN":
        supply_temp = None
        return_temp = None
        power = round(random.uniform(1.0, 5.0) + _noise(0.5), 1)
        if alarm: alarm_msg = "팬 진동 이상"
    else:
        supply_temp = round(base + _noise(2.0), 1)
        return_temp = None
        power = round(random.uniform(0.5, 3.0) + _noise(0.3), 1)
        if alarm: alarm_msg = "통신 이상"

    return EquipmentStatus(
        tag=tag, name=name, equipment_type=equipment_type, floor=floor,
        running=running, supply_temp=supply_temp, return_temp=return_temp,
        set_temp=set_temp_val, power_kw=max(0.0, power),
        alarm=alarm, alarm_message=alarm_msg if alarm else None,
    )
