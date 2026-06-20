from uuid import UUID

from fastapi import (
    Depends,
    HTTPException
)

from fastapi.security import (
    HTTPBearer,
    HTTPAuthorizationCredentials
)

from jose import jwt, JWTError

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.core.database import get_db

from app.models.trainer import Trainer


security = HTTPBearer()


async def get_current_trainer(
    credentials: HTTPAuthorizationCredentials = Depends(
        security
    ),
    db: AsyncSession = Depends(get_db)
):
    token = credentials.credentials

    try:
        payload = jwt.decode(
            token,
            settings.JWT_SECRET,
            algorithms=[
                settings.JWT_ALGORITHM
            ]
        )

        if payload["type"] != "access":
            raise HTTPException(
                status_code=401,
                detail="Invalid token"
            )

        trainer_id = UUID(
            payload["sub"]
        )

    except JWTError:
        raise HTTPException(
            status_code=401,
            detail="Invalid token"
        )

    result = await db.execute(
        select(Trainer).where(
            Trainer.id == trainer_id
        )
    )

    trainer = result.scalar_one_or_none()

    if not trainer:
        raise HTTPException(
            status_code=401,
            detail="Trainer not found"
        )

    return trainer