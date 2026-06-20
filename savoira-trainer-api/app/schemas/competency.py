from pydantic import BaseModel


class CompetencyItem(BaseModel):
    category: str
    value: str


class CompetencyResponse(BaseModel):
    category: str
    value: str

    class Config:
        from_attributes = True