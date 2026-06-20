from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from app.core.database import engine
from app.models.base import Base
from fastapi.middleware.cors import CORSMiddleware
from app.models.trainer import Trainer
from app.models.availability import TrainerAvailability
from app.models.invoice import Invoice
from app.models.refresh_token import TrainerRefreshToken

from app.api.trainer import router as trainer_router
from app.api.competency import router as competency_router
from app.api.availability import router as availability_router
from app.api.avatar import router as avatar_router
from app.models.magic_link import TrainerMagicLink
from app.api.invoice import router as invoice_router
from app.api.auth import router as auth_router

@asynccontextmanager
async def lifespan(app: FastAPI):
    print("STARTUP RUNNING")
    yield


app = FastAPI(
    title="Savoira Trainer API",
    version="1.0.0",
    lifespan=lifespan
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.mount(
    "/uploads",
    StaticFiles(directory="uploads"),
    name="uploads"
)
app.include_router(trainer_router)
app.include_router(competency_router)
app.include_router(availability_router)
app.include_router(avatar_router)
app.include_router(invoice_router)
app.include_router(auth_router)

@app.get("/health")
async def health():
    return {"status": "ok"}