from __future__ import annotations

from datetime import datetime

from fastapi import APIRouter, HTTPException

from models.equipment import (
    CommandHistory,
    CommandRequest,
    CommandResponse,
    EquipmentCommand,
    EquipmentStatus,
    MappingEntry,
    MappingUpdate,
)
from services.mapping import (
    get_mapping_by_tag,
    load_mappings,
    save_mappings,
)
from services.mock_ems import (
    generate_status,
    init_equipment_state,
    set_running,
    set_temp,
)

router = APIRouter()

_command_history: list[dict] = []


@router.get("/equipment", response_model=list[EquipmentStatus])
async def list_equipment():
    """전체 설비 상태 목록 조회."""
    mappings = load_mappings()
    results = []
    for m in mappings:
        init_equipment_state(m.ems_tag, m.equipment_type)
        status = generate_status(m.ems_tag, m.name, m.equipment_type, m.floor)
        results.append(status)
    return results


@router.get("/equipment/{tag}", response_model=EquipmentStatus)
async def get_equipment(tag: str):
    """특정 설비 상태 조회."""
    mapping = get_mapping_by_tag(tag)
    if not mapping:
        raise HTTPException(status_code=404, detail=f"Equipment tag '{tag}' not found")
    init_equipment_state(mapping.ems_tag, mapping.equipment_type)
    return generate_status(mapping.ems_tag, mapping.name, mapping.equipment_type, mapping.floor)


@router.post("/equipment/{tag}/command", response_model=CommandResponse)
async def send_command(tag: str, req: CommandRequest):
    """설비 제어 명령 전송."""
    mapping = get_mapping_by_tag(tag)
    if not mapping:
        raise HTTPException(status_code=404, detail=f"Equipment tag '{tag}' not found")

    now = datetime.now().isoformat()

    if req.command == EquipmentCommand.START:
        set_running(tag, True)
        msg = f"{mapping.name} 기동 명령 완료"
    elif req.command == EquipmentCommand.STOP:
        set_running(tag, False)
        msg = f"{mapping.name} 정지 명령 완료"
    elif req.command == EquipmentCommand.SET_TEMP:
        if req.value is None:
            raise HTTPException(status_code=400, detail="SET_TEMP requires a value")
        set_temp(tag, req.value)
        msg = f"{mapping.name} 설정온도 {req.value}°C 변경 완료"
    elif req.command == EquipmentCommand.SET_SPEED:
        msg = f"{mapping.name} 속도 변경 완료"
    else:
        msg = f"{mapping.name} 명령 처리됨"

    history_entry = {
        "timestamp": now,
        "tag": tag,
        "command": req.command,
        "value": req.value,
        "success": True,
        "message": msg,
    }
    _command_history.append(history_entry)

    return CommandResponse(success=True, tag=tag, command=req.command, message=msg)


@router.get("/equipment/{tag}/history", response_model=list[CommandHistory])
async def get_command_history(tag: str):
    """특정 설비 제어 이력 조회."""
    entries = [h for h in _command_history if h["tag"] == tag]
    return [CommandHistory(**h) for h in entries[-50:]]


@router.get("/history", response_model=list[CommandHistory])
async def get_all_history():
    """전체 제어 이력 조회."""
    return [CommandHistory(**h) for h in _command_history[-100:]]


@router.get("/mapping", response_model=list[MappingEntry])
async def get_mappings():
    """IFC expressID <-> EMS 태그 매핑 조회."""
    return load_mappings()


@router.put("/mapping", response_model=list[MappingEntry])
async def update_mappings(data: MappingUpdate):
    """매핑 업데이트."""
    save_mappings(data.mappings)
    return data.mappings
