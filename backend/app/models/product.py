
from sqlalchemy import (
    Column,
    Integer,
    String,
    Text,
    DateTime,
    Boolean,
    Date,
    Float,
    JSON
)
from sqlalchemy.sql import func

from app.database.database import Base


class Product(Base):

    __tablename__ = "products"

    id = Column(Integer, primary_key=True, index=True)

    # Basic product information
    product_name = Column(String(200), nullable=False)
    brand = Column(String(150), nullable=True)
    category = Column(String(100), nullable=True)
    product_url = Column(Text, nullable=True)
    image_url = Column(Text, nullable=True)
    ingredients = Column(Text, nullable=True)

    # Product suitability attributes
    price = Column(Float, nullable=True)
    suitable_skin_types = Column(JSON, default=list)
    target_concerns = Column(JSON, default=list)
    fragrance_notes = Column(JSON, default=list)

    # Analysis status
    analysis_status = Column(String(50), default="pending")

    # Favourite feature
    is_favourite = Column(Boolean, default=False, nullable=False)

    # Product usage lifecycle
    usage_status = Column(
        String(50),
        default="want_to_try",
        nullable=False
    )

    # Usage journal
    start_date = Column(Date, nullable=True)
    starting_quantity = Column(Float, nullable=True)
    quantity_unit = Column(String(30), nullable=True)
    completion_date = Column(Date, nullable=True)
    usage_notes = Column(Text, nullable=True)

    # Completion decision
    completion_decision = Column(String(50), nullable=True)

    created_at = Column(DateTime, server_default=func.now())
