import uuid

from sqlalchemy import (
    String,
    Date,
    Numeric,
    SmallInteger,
    DateTime,
    ForeignKey,
    func,
    CheckConstraint
)

from sqlalchemy.dialects.postgresql import UUID

from sqlalchemy.orm import (
    Mapped,
    mapped_column
)

from app.models.base import Base


class Invoice(Base):
    __tablename__ = "invoices"

    __table_args__ = (
        CheckConstraint(
            "status IN ('draft', 'pending', 'paid', 'overdue')",
            name="invoice_status_check"
        ),
    )

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4
    )

    invoice_number: Mapped[str] = mapped_column(
        String(30),
        unique=True,
        nullable=False
    )

    trainer_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("trainers.id"),
        nullable=False
    )

    client_id: Mapped[uuid.UUID | None] = mapped_column(
    UUID(as_uuid=True),
    nullable=True
)

    project_title: Mapped[str] = mapped_column(
        String(255),
        nullable=False
    )

    training_date: Mapped[Date] = mapped_column(
        Date,
        nullable=False
    )

    days: Mapped[int] = mapped_column(
        SmallInteger,
        nullable=False
    )

    daily_rate: Mapped[float] = mapped_column(
        Numeric(10, 2),
        nullable=False
    )

    gross_amount: Mapped[float] = mapped_column(
        Numeric(10, 2),
        nullable=False
    )

    tds_rate: Mapped[float] = mapped_column(
        Numeric(5, 2),
        default=10.00
    )

    tds_amount: Mapped[float] = mapped_column(
        Numeric(10, 2),
        nullable=False
    )

    net_amount: Mapped[float] = mapped_column(
        Numeric(10, 2),
        nullable=False
    )

    status: Mapped[str] = mapped_column(
        String(20),
        default="draft"
    )

    paid_on: Mapped[Date | None] = mapped_column(
        Date
    )

    created_at: Mapped[str] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    updated_at: Mapped[str] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now()
    )