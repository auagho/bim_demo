from __future__ import annotations

import json
from pathlib import Path

from models.equipment import MappingEntry

DATA_DIR = Path(__file__).resolve().parent.parent / "data"
MAPPING_FILE = DATA_DIR / "equipment_mapping.json"


def _ensure_file() -> None:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    if not MAPPING_FILE.exists():
        MAPPING_FILE.write_text(json.dumps({"mappings": _default_mappings()}, ensure_ascii=False, indent=2))


def _default_mappings() -> list[dict]:
    """샘플 IFC(school_str.ifc) 기준 데모용 매핑 데이터."""
    return [
        {
            "express_id": 6518,
            "ifc_type": "IfcFlowTerminal",
            "name": "AHU-01",
            "ems_tag": "B1_AHU_01",
            "floor": "1F",
            "equipment_type": "AHU",
        },
        {
            "express_id": 6522,
            "ifc_type": "IfcFlowTerminal",
            "name": "AHU-02",
            "ems_tag": "B1_AHU_02",
            "floor": "1F",
            "equipment_type": "AHU",
        },
        {
            "express_id": 6526,
            "ifc_type": "IfcFlowTerminal",
            "name": "AHU-03",
            "ems_tag": "B1_AHU_03",
            "floor": "2F",
            "equipment_type": "AHU",
        },
        {
            "express_id": 6530,
            "ifc_type": "IfcEnergyConversionDevice",
            "name": "CHILLER-01",
            "ems_tag": "CH_01",
            "floor": "B1",
            "equipment_type": "CHILLER",
        },
        {
            "express_id": 6534,
            "ifc_type": "IfcPump",
            "name": "PUMP-01",
            "ems_tag": "P_01",
            "floor": "B1",
            "equipment_type": "PUMP",
        },
        {
            "express_id": 6538,
            "ifc_type": "IfcBoiler",
            "name": "BOILER-01",
            "ems_tag": "BL_01",
            "floor": "B1",
            "equipment_type": "BOILER",
        },
    ]


def load_mappings() -> list[MappingEntry]:
    _ensure_file()
    raw = json.loads(MAPPING_FILE.read_text())
    return [MappingEntry(**m) for m in raw["mappings"]]


def save_mappings(mappings: list[MappingEntry]) -> None:
    _ensure_file()
    data = {"mappings": [m.model_dump() for m in mappings]}
    MAPPING_FILE.write_text(json.dumps(data, ensure_ascii=False, indent=2))


def get_mapping_by_express_id(express_id: int) -> MappingEntry | None:
    for m in load_mappings():
        if m.express_id == express_id:
            return m
    return None


def get_mapping_by_tag(tag: str) -> MappingEntry | None:
    for m in load_mappings():
        if m.ems_tag == tag:
            return m
    return None
