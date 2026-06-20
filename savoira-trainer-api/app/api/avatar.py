from pathlib import Path
from uuid import uuid4

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.auth import get_current_trainer
from app.core.database import get_db
from app.models.trainer import Trainer

router = APIRouter(
    prefix="/trainer/me",
    tags=["Trainer Avatar"]
)

UPLOAD_DIR = Path("uploads/trainers")
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)


@router.post("/avatar")
async def upload_avatar(
    file: UploadFile = File(...),
    current_trainer: Trainer = Depends(
        get_current_trainer
    ),
    db: AsyncSession = Depends(get_db)
):
    trainer = current_trainer

    extension = file.filename.split(".")[-1]

    filename = f"{uuid4()}.{extension}"

    filepath = UPLOAD_DIR / filename

    with open(filepath, "wb") as buffer:
        buffer.write(await file.read())

    trainer.avatar_url = f"/uploads/trainers/{filename}"

    await db.commit()

    return {
        "avatar_url": trainer.avatar_url
    }