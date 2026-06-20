from uuid import UUID
from app.core.auth import get_current_trainer
from app.models.trainer import Trainer
from datetime import date, datetime
from fastapi import (
    APIRouter,
    Depends,
    HTTPException
)

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db

from app.models.invoice import Invoice

from app.schemas.invoice import (
    InvoiceCreate,
    InvoiceStatusUpdate,
    InvoiceResponse
)

router = APIRouter(
    prefix="/trainer/me/invoices",
    tags=["Invoices"]
)


@router.get(
    "",
    response_model=list[InvoiceResponse]
)
async def get_invoices(
    status: str | None = None,
    client_id: UUID | None = None,
    start_date: date | None = None,
    end_date: date | None = None,
    current_trainer: Trainer = Depends(
        get_current_trainer
    ),
    db: AsyncSession = Depends(get_db)
):
    query = select(Invoice).where(
    Invoice.trainer_id == current_trainer.id
)

    if status:
        query = query.where(
            Invoice.status == status
        )

    if client_id:
        query = query.where(
            Invoice.client_id == client_id
        )

    if start_date:
        query = query.where(
            Invoice.training_date >= start_date
        )

    if end_date:
        query = query.where(
            Invoice.training_date <= end_date
        )

    result = await db.execute(query)

    invoices = result.scalars().all()

    return invoices


@router.get(
    "/{invoice_id}",
    response_model=InvoiceResponse
)
async def get_invoice(
    invoice_id: UUID,
    current_trainer: Trainer = Depends(
        get_current_trainer
    ),
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(
        select(Invoice).where(
    Invoice.id == invoice_id,
    Invoice.trainer_id == current_trainer.id
)
    )

    invoice = result.scalar_one_or_none()

    if not invoice:
        raise HTTPException(
            status_code=404,
            detail="Invoice not found"
        )

    return invoice


@router.post(
    "",
    response_model=InvoiceResponse
)
async def create_invoice(
    payload: InvoiceCreate,
    current_trainer: Trainer = Depends(
        get_current_trainer
    ),
    db: AsyncSession = Depends(get_db)
):
    gross_amount = (
        payload.days *
        payload.daily_rate
    )

    tds_amount = round(
        gross_amount *
        payload.tds_rate / 100,
        2
    )

    net_amount = round(
        gross_amount - tds_amount,
        2
    )

    year = datetime.now().year

    invoice_count_result = await db.execute(
        select(Invoice)
    )

    invoice_count = len(
        invoice_count_result.scalars().all()
    )

    invoice_number = (
        f"INV-{year}-{invoice_count + 1:03d}"
    )

    invoice = Invoice(
        invoice_number=invoice_number,

        trainer_id=current_trainer.id,
        client_id=payload.client_id,

        project_title=payload.project_title,

        training_date=payload.training_date,

        days=payload.days,

        daily_rate=payload.daily_rate,

        gross_amount=gross_amount,

        tds_rate=payload.tds_rate,

        tds_amount=tds_amount,

        net_amount=net_amount,

        status="draft"
    )

    db.add(invoice)

    await db.commit()

    await db.refresh(invoice)

    return invoice


@router.patch(
    "/{invoice_id}",
    response_model=InvoiceResponse
)
async def update_invoice_status(
    invoice_id: UUID,
    payload: InvoiceStatusUpdate,
    current_trainer: Trainer = Depends(
        get_current_trainer
    ),
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(
        select(Invoice).where(
    Invoice.id == invoice_id,
    Invoice.trainer_id == current_trainer.id
)
    )

    invoice = result.scalar_one_or_none()

    if not invoice:
        raise HTTPException(
            status_code=404,
            detail="Invoice not found"
        )

    invoice.status = payload.status
    invoice.paid_on = payload.paid_on

    await db.commit()

    await db.refresh(invoice)

    return invoice