import uuid

from sqlalchemy import (
    String,
    Text,
    Numeric,
    Boolean,
    SmallInteger,
    DateTime,
    func
)

from sqlalchemy.dialects.postgresql import UUID

from sqlalchemy.orm import (
    Mapped,
    mapped_column
)

from app.models.base import Base


class Trainer(Base):

    __tablename__ = "trainers"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4
    )

    email: Mapped[str] = mapped_column(
        String(255),
        unique=True,
        nullable=False
    )

    phone: Mapped[str] = mapped_column(
        String(20),
        nullable=False
    )

    first_name: Mapped[str] = mapped_column(
        String(100),
        nullable=False
    )

    last_name: Mapped[str] = mapped_column(
        String(100),
        nullable=False
    )

    tagline: Mapped[str | None] = mapped_column(
        String(255)
    )

    bio: Mapped[str | None] = mapped_column(
        Text
    )

    city: Mapped[str] = mapped_column(
        String(100),
        nullable=False
    )

    state: Mapped[str | None] = mapped_column(
        String(100)
    )

    daily_rate: Mapped[float | None] = mapped_column(
        Numeric(10, 2)
    )

    otr_rate: Mapped[float | None] = mapped_column(
        Numeric(10, 2)
    )

    gst_number: Mapped[str | None] = mapped_column(
        String(20)
    )

    pan_number: Mapped[str | None] = mapped_column(
        String(20)
    )

    primary_domain: Mapped[str | None] = mapped_column(
        String(100)
    )

    trainer_type: Mapped[str | None] = mapped_column(
        String(100)
    )

    linkedin_url: Mapped[str | None] = mapped_column(
        String(255)
    )

    github_url: Mapped[str | None] = mapped_column(
        String(255)
    )

    video_intro_url: Mapped[str | None] = mapped_column(
        String(255)
    )

    total_trained: Mapped[int | None] = mapped_column(
        SmallInteger,
        nullable=True
    )

    nps_score: Mapped[int | None] = mapped_column(
        SmallInteger,
        nullable=True
    )

    notable_clients: Mapped[str | None] = mapped_column(
        Text
    )

    testimonial_url: Mapped[str | None] = mapped_column(
        String(255)
    )

    avatar_url: Mapped[str | None] = mapped_column(
        String(255)
    )

    profile_pct: Mapped[int] = mapped_column(
        SmallInteger,
        default=0
    )

    is_active: Mapped[bool] = mapped_column(
        Boolean,
        default=True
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
