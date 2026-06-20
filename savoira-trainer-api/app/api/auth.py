import hashlib
import secrets
from app.core.auth import get_current_trainer
from app.models.trainer import Trainer
from app.models.magic_link import TrainerMagicLink
from app.models.refresh_token import TrainerRefreshToken
from datetime import (
    datetime,
    timedelta,
    timezone
)

from fastapi import (
    APIRouter,
    Depends,
    HTTPException
)

from jose import jwt

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.config import settings

from app.schemas.auth import (
    MagicLinkRequest,
    MagicLinkVerify,
    RefreshTokenRequest,
    TokenResponse
)

router = APIRouter(
    prefix="/auth",
    tags=["Authentication"]
)


def create_access_token(
    trainer_id: str
):
    expire = (
        datetime.now(timezone.utc)
        + timedelta(
            minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES
        )
    )

    payload = {
        "sub": trainer_id,
        "type": "access",
        "exp": expire
    }

    return jwt.encode(
        payload,
        settings.JWT_SECRET,
        algorithm=settings.JWT_ALGORITHM
    )


def create_refresh_token(
    trainer_id: str,
    db: AsyncSession
):
    refresh_token = secrets.token_hex(32)
    token_hash = hashlib.sha256(
        refresh_token.encode()
    ).hexdigest()

    expires_at = (
        datetime.now(timezone.utc)
        + timedelta(
            days=settings.REFRESH_TOKEN_EXPIRE_DAYS
        )
    )

    refresh_token_record = TrainerRefreshToken(
        trainer_id=trainer_id,
        token=token_hash,
        expires_at=expires_at
    )

    db.add(refresh_token_record)

    return refresh_token


@router.post("/magic-link/request")
async def request_magic_link(
    payload: MagicLinkRequest,
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(
        select(Trainer).where(
            Trainer.email == payload.email
        )
    )

    trainer = result.scalar_one_or_none()

    if not trainer:
        raise HTTPException(
            status_code=404,
            detail="Trainer not found"
        )

    token = secrets.token_hex(32)
    token_hash = hashlib.sha256(
        token.encode()
    ).hexdigest()

    magic_link = TrainerMagicLink(
        trainer_id=trainer.id,
        token=token_hash,
        expires_at=(
            datetime.now(timezone.utc)
            + timedelta(
                hours=settings.MAGIC_LINK_TTL_HOURS
            )
        )
    )

    db.add(magic_link)

    await db.commit()

    return {
        "magic_token": token
    }


@router.post(
    "/magic-link/verify",
    response_model=TokenResponse
)
async def verify_magic_link(
    payload: MagicLinkVerify,
    db: AsyncSession = Depends(get_db)
):
    token_hash = hashlib.sha256(
        payload.token.encode()
    ).hexdigest()

    result = await db.execute(
        select(TrainerMagicLink).where(
            TrainerMagicLink.token == token_hash
        )
    )

    link = result.scalar_one_or_none()

    if not link:
        raise HTTPException(
            status_code=400,
            detail="Invalid token"
        )

    if link.used_at:
        raise HTTPException(
            status_code=410,
            detail="Token already used"
        )

    if link.expires_at < datetime.now(timezone.utc):
        raise HTTPException(
            status_code=410,
            detail="Token expired"
        )

    link.used_at = datetime.now(timezone.utc)

    access_token = create_access_token(
        str(link.trainer_id)
    )

    refresh_token = create_refresh_token(
        str(link.trainer_id),
        db
    )

    await db.commit()

    return TokenResponse(
        access_token=access_token,
        refresh_token=refresh_token
    )


@router.post("/refresh")
async def refresh_token(
    payload: RefreshTokenRequest,
    db: AsyncSession = Depends(get_db)
):
    token_hash = hashlib.sha256(
        payload.refresh_token.encode()
    ).hexdigest()

    result = await db.execute(
        select(TrainerRefreshToken).where(
            TrainerRefreshToken.token == token_hash,
            TrainerRefreshToken.revoked_at == None,
            TrainerRefreshToken.expires_at > datetime.now(timezone.utc)
        )
    )

    token_record = result.scalar_one_or_none()

    if not token_record:
        raise HTTPException(
            status_code=401,
            detail="Invalid refresh token"
        )

    token_record.revoked_at = datetime.now(timezone.utc)

    new_refresh_token = create_refresh_token(
        str(token_record.trainer_id),
        db
    )

    await db.commit()

    access_token = create_access_token(
        str(token_record.trainer_id)
    )

    return {
        "access_token": access_token,
        "refresh_token": new_refresh_token,
        "token_type": "bearer"
    }


@router.post("/logout")
async def logout(
    payload: RefreshTokenRequest,
    db: AsyncSession = Depends(get_db)
):
    token_hash = hashlib.sha256(
        payload.refresh_token.encode()
    ).hexdigest()

    result = await db.execute(
        select(TrainerRefreshToken).where(
            TrainerRefreshToken.token == token_hash,
            TrainerRefreshToken.revoked_at == None
        )
    )

    token_record = result.scalar_one_or_none()

    if token_record:
        token_record.revoked_at = datetime.now(timezone.utc)
        await db.commit()

    return {
        "message": "Logged out"
    }