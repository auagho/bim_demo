from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from routers import equipment, ifc

app = FastAPI(title="BIM EMS Demo API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(equipment.router, prefix="/api")
app.include_router(ifc.router, prefix="/api")


@app.get("/api/health")
async def health():
    return {"status": "ok"}
