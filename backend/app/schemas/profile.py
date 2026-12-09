
from pydantic import BaseModel, Field


class BeautyProfileCreate(BaseModel):

    skin_type: str

    concerns: list[str] = Field(default_factory=list)

    fragrances: list[str] = Field(default_factory=list)

    avoid_ingredients: str = ""

    favourite_brands: str = ""

    monthly_budget: str = "flexible"


class BeautyProfileResponse(BeautyProfileCreate):

    id: int
