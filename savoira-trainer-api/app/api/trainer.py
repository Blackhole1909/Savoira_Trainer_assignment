from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.auth import get_current_trainer
from app.core.database import get_db
from app.models.trainer import Trainer
from app.models.competency import TrainerCompetency
from app.schemas.trainer import (TrainerResponse, TrainerUpdate)

router = APIRouter(
    prefix="/trainer",
    tags=["Trainer"]
)


@router.get("/me", response_model=TrainerResponse)
async def get_me(
    current_trainer: Trainer = Depends(
        get_current_trainer
    )
):
    return current_trainer


@router.patch("/me", response_model=TrainerResponse)
async def update_me(
    payload: TrainerUpdate,
    current_trainer: Trainer = Depends(
        get_current_trainer
    ),
    db: AsyncSession = Depends(get_db)
):
    update_data = payload.model_dump(exclude_unset=True)

    for key, value in update_data.items():
        setattr(current_trainer, key, value)

    current_trainer.profile_pct = await calculate_profile_pct(
        current_trainer,
        db
    )

    await db.commit()
    await db.refresh(current_trainer)

    return current_trainer


async def calculate_profile_pct(
    trainer: Trainer,
    db: AsyncSession
) -> int:
    score = 0

    # --- Core Identity — 6 pts each, max 30 ---
    core_identity_fields = (
        trainer.first_name,
        trainer.last_name,
        trainer.email,
        trainer.phone,
        trainer.city,
    )
    score += sum(6 for field in core_identity_fields if field)

    # --- Professional — 5 pts each, max 25 ---
    professional_fields = (
        trainer.tagline,
        trainer.bio,
        trainer.daily_rate,
        trainer.primary_domain,
        trainer.trainer_type,
    )
    score += sum(5 for field in professional_fields if field is not None)

    # --- Competencies — 4 pts each, max 16 ---
    # topics >= 3, industries >= 1, certifications present, languages present
    result = await db.execute(
        select(TrainerCompetency).where(
            TrainerCompetency.trainer_id == trainer.id
        )
    )
    competencies = result.scalars().all()

    by_category: dict[str, int] = {}
    for c in competencies:
        key = c.category.strip().lower()
        by_category[key] = by_category.get(key, 0) + 1

    if by_category.get("topics", 0) >= 3:
        score += 4
    if by_category.get("industries", 0) >= 1:
        score += 4
    if by_category.get("certifications", 0) >= 1:
        score += 4
    if by_category.get("languages", 0) >= 1:
        score += 4

    # --- Digital Presence — 5 pts each, max 15 ---
    digital_presence_fields = (
        trainer.linkedin_url,
        trainer.github_url,
        trainer.video_intro_url,
    )
    score += sum(5 for field in digital_presence_fields if field)

    # --- Trust Signals — 3 pts each, max 9 ---
    # total_trained, nps_score, notable_clients >= 2
    if trainer.total_trained is not None:
        score += 3
    if trainer.nps_score is not None:
        score += 3
    if trainer.notable_clients:
        notable_count = len(
            [c for c in trainer.notable_clients.split(",") if c.strip()]
        )
        if notable_count >= 2:
            score += 3

    # --- Social Proof — 5 pts each, max 5 ---
    if trainer.testimonial_url:
        score += 5

    return min(score, 100)