from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select, delete
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.auth import get_current_trainer
from app.core.database import get_db
from app.models.competency import TrainerCompetency
from app.models.trainer import Trainer
from app.schemas.competency import (
    CompetencyItem,
    CompetencyResponse
)

router = APIRouter(
    prefix="/trainer/me",
    tags=["Competencies"]
)


@router.get(
    "/competencies",
    response_model=list[CompetencyResponse]
)
async def get_competencies(
    current_trainer: Trainer = Depends(
        get_current_trainer
    ),
    db: AsyncSession = Depends(get_db)
):
    trainer = current_trainer

    result = await db.execute(
        select(TrainerCompetency).where(
            TrainerCompetency.trainer_id == trainer.id
        )
    )

    return result.scalars().all()


@router.put("/competencies")
async def replace_competencies(
    payload: list[CompetencyItem],
    current_trainer: Trainer = Depends(
        get_current_trainer
    ),
    db: AsyncSession = Depends(get_db)
):
    trainer = current_trainer

    await db.execute(
        delete(TrainerCompetency).where(
            TrainerCompetency.trainer_id == trainer.id
        )
    )

    for item in payload:
        db.add(
            TrainerCompetency(
                trainer_id=trainer.id,
                category=item.category,
                value=item.value
            )
        )

    await db.commit()

    return {
        "count": len(payload),
        "message": "Competencies updated"
    }