
from pydantic import BaseModel, ConfigDict, Field
from typing import Optional
from datetime import datetime, date


class ProductCreate(BaseModel):
    product_name: str
    brand: Optional[str] = None
    category: Optional[str] = None
    product_url: Optional[str] = None
    image_url: Optional[str] = None
    ingredients: Optional[str] = None

    # Product suitability attributes
    price: Optional[float] = Field(default=None, ge=0)
    suitable_skin_types: list[str] = Field(default_factory=list)
    target_concerns: list[str] = Field(default_factory=list)
    fragrance_notes: list[str] = Field(default_factory=list)


class ProductUpdate(BaseModel):
    product_name: Optional[str] = None
    brand: Optional[str] = None
    category: Optional[str] = None
    product_url: Optional[str] = None
    image_url: Optional[str] = None
    ingredients: Optional[str] = None

    # Product suitability attributes
    price: Optional[float] = Field(default=None, ge=0)
    suitable_skin_types: Optional[list[str]] = None
    target_concerns: Optional[list[str]] = None
    fragrance_notes: Optional[list[str]] = None

    is_favourite: Optional[bool] = None

    usage_status: Optional[str] = None
    completion_decision: Optional[str] = None

    # Usage Journal fields
    start_date: Optional[date] = None
    starting_quantity: Optional[float] = None
    quantity_unit: Optional[str] = None
    completion_date: Optional[date] = None
    usage_notes: Optional[str] = None


class ProductResponse(ProductCreate):
    id: int
    analysis_status: str

    is_favourite: bool
    usage_status: str
    completion_decision: Optional[str] = None

    # Usage Journal fields
    start_date: Optional[date] = None
    starting_quantity: Optional[float] = None
    quantity_unit: Optional[str] = None
    completion_date: Optional[date] = None
    usage_notes: Optional[str] = None

    created_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)
