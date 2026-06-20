from datetime import date
from typing import Optional

from pydantic import BaseModel


class AvailabilityResponse(BaseModel):
    date: date
    status: str
    note: Optional[str] = None

    class Config:
        from_attributes = True


class AvailabilityUpdate(BaseModel):
    status: str
    note: Optional[str] = None


class BulkAvailabilityUpdate(BaseModel):
    from_date: date
    to_date: date
    status: str