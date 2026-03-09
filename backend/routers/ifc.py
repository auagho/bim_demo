from __future__ import annotations

from pathlib import Path

from fastapi import APIRouter, HTTPException, UploadFile
from fastapi.responses import FileResponse

router = APIRouter()

IFC_DIR = Path(__file__).resolve().parent.parent / "data" / "ifc_files"


@router.post("/ifc/upload")
async def upload_ifc(file: UploadFile):
    """IFC 파일 업로드."""
    if not file.filename or not file.filename.lower().endswith(".ifc"):
        raise HTTPException(status_code=400, detail="Only .ifc files are allowed")

    IFC_DIR.mkdir(parents=True, exist_ok=True)
    dest = IFC_DIR / file.filename
    content = await file.read()
    dest.write_bytes(content)

    return {"filename": file.filename, "size": len(content)}


@router.get("/ifc/{filename}")
async def get_ifc(filename: str):
    """IFC 파일 서빙."""
    filepath = IFC_DIR / filename
    if not filepath.exists():
        raise HTTPException(status_code=404, detail=f"IFC file '{filename}' not found")
    return FileResponse(filepath, media_type="application/octet-stream", filename=filename)


@router.get("/ifc")
async def list_ifc():
    """업로드된 IFC 파일 목록."""
    IFC_DIR.mkdir(parents=True, exist_ok=True)
    files = [f.name for f in IFC_DIR.glob("*.ifc")]
    return {"files": files}
