from uuid import UUID
from datetime import date, datetime

from pydantic import BaseModel


class InvoiceCreate(BaseModel):
    client_id: UUID | None = None
    project_title: str
    training_date: date
    days: int
    daily_rate: float
    tds_rate: float = 10


class InvoiceStatusUpdate(BaseModel):
    status: str
    paid_on: date | None = None


class InvoiceResponse(BaseModel):
    id: UUID

    invoice_number: str

    trainer_id: UUID
    client_id: UUID | None

    project_title: str

    training_date: date

    days: int

    daily_rate: float

    gross_amount: float

    tds_rate: float

    tds_amount: float

    net_amount: float

    status: str

    paid_on: date | None

    created_at: datetime

    class Config:
        from_attributes = True