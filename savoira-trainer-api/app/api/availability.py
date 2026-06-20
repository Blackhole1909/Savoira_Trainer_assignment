from datetime import timedelta, date
from app.core.auth import get_current_trainer
from app.models.trainer import Trainer
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import delete, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.models.availability import TrainerAvailability
from app.models.trainer import Trainer
from app.schemas.availability import (
    AvailabilityResponse,
    AvailabilityUpdate,
    BulkAvailabilityUpdate
)

router = APIRouter(
    prefix="/trainer/me/availability",
    tags=["Availability"]
)


@router.get(
    "",
    response_model=list[AvailabilityResponse]
)
async def get_availability(
    month: str,
    current_trainer: Trainer = Depends(
        get_current_trainer
    ),
    db: AsyncSession = Depends(get_db)
):
    try:
        start_date = date.fromisoformat(f"{month}-01")
    except ValueError:
        raise HTTPException(
            status_code=400,
            detail="month must be YYYY-MM"
        )

    end_month = (
        start_date.replace(day=28)
        + timedelta(days=4)
    )
    end_date = end_month - timedelta(days=end_month.day)

    result = await db.execute(
        select(TrainerAvailability).where(
            TrainerAvailability.trainer_id == current_trainer.id,
            TrainerAvailability.date >= start_date,
            TrainerAvailability.date <= end_date
        )
    )

    return result.scalars().all()


@router.put("/{availability_date}")
async def update_day(
    availability_date: date,
    payload: AvailabilityUpdate,
    current_trainer: Trainer = Depends(
        get_current_trainer
    ),
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(
        select(TrainerAvailability).where(
            TrainerAvailability.trainer_id == current_trainer.id,
            TrainerAvailability.date == availability_date
        )
    )

    availability = result.scalars().first()

    if availability:
        availability.status = payload.status
        availability.note = payload.note

    else:
        availability = TrainerAvailability(
            trainer_id=current_trainer.id,
            date=availability_date,
            status=payload.status,
            note=payload.note
        )

        db.add(availability)

    await db.commit()

    return {
        "message": "Availability updated"
    }


@router.post("/bulk")
async def bulk_update(
    payload: BulkAvailabilityUpdate,
    current_trainer: Trainer = Depends(
        get_current_trainer
    ),
    db: AsyncSession = Depends(get_db)
):
    current = payload.from_date

    while current <= payload.to_date:

        db.add(
            TrainerAvailability(
                trainer_id=current_trainer.id,
                date=current,
                status=payload.status
            )
        )

        current += timedelta(days=1)

    await db.commit()

    return {
        "message": "Bulk update successful"
    }


@router.delete("/{availability_date}")
async def reset_day(
    availability_date: date,
    current_trainer: Trainer = Depends(
        get_current_trainer
    ),
    db: AsyncSession = Depends(get_db)
):
    await db.execute(
        delete(TrainerAvailability).where(
            TrainerAvailability.trainer_id == current_trainer.id,
            TrainerAvailability.date == availability_date
        )
    )

    await db.commit()

    return {
        "message": "Day reset"
    }