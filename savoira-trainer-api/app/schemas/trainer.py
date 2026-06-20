from uuid import UUID
from pydantic import BaseModel
from typing import Optional


class TrainerResponse(BaseModel):
    id: UUID
    email: str
    phone: str
    first_name: str
    last_name: str
    tagline: Optional[str] = None
    bio: Optional[str] = None
    city: str
    state: Optional[str] = None
    primary_domain: Optional[str] = None
    trainer_type: Optional[str] = None
    linkedin_url: Optional[str] = None
    github_url: Optional[str] = None
    video_intro_url: Optional[str] = None
    total_trained: Optional[int] = None
    nps_score: Optional[int] = None
    notable_clients: Optional[str] = None
    testimonial_url: Optional[str] = None
    avatar_url: Optional[str] = None
    profile_pct: int

    class Config:
        from_attributes = True

class TrainerUpdate(BaseModel):
    phone: Optional[str] = None
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    tagline: Optional[str] = None
    bio: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    primary_domain: Optional[str] = None
    trainer_type: Optional[str] = None
    linkedin_url: Optional[str] = None
    github_url: Optional[str] = None
    video_intro_url: Optional[str] = None
    total_trained: Optional[int] = None
    nps_score: Optional[int] = None
    notable_clients: Optional[str] = None
    testimonial_url: Optional[str] = None
    avatar_url: Optional[str] = None