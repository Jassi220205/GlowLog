
from sqlalchemy import Column, Integer, String, Text, JSON
from app.database.database import Base


class BeautyProfile(Base):

    __tablename__ = "beauty_profiles"

    id = Column(Integer, primary_key=True, index=True)

    skin_type = Column(String(50), nullable=False)

    concerns = Column(JSON, default=list)

    fragrances = Column(JSON, default=list)

    avoid_ingredients = Column(Text, default="")

    favourite_brands = Column(Text, default="")

    monthly_budget = Column(String(50), default="flexible")
