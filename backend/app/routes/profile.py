
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.models.profile import BeautyProfile
from app.schemas.profile import (
    BeautyProfileCreate,
    BeautyProfileResponse
)

router = APIRouter(
    prefix="/api/profile",
    tags=["Beauty Profile"]
)


# Get saved profile
@router.get("/", response_model=BeautyProfileResponse | None)
def get_profile(db: Session = Depends(get_db)):

    profile = db.query(BeautyProfile).first()

    return profile


# Create or update profile
@router.put("/", response_model=BeautyProfileResponse)
def save_profile(
    profile_data: BeautyProfileCreate,
    db: Session = Depends(get_db)
):

    profile = db.query(BeautyProfile).first()

    if profile is None:
        profile = BeautyProfile()

    for field, value in profile_data.model_dump().items():
        setattr(profile, field, value)

    db.add(profile)
    db.commit()
    db.refresh(profile)

    return profile


# Delete profile
@router.delete("/")
def delete_profile(db: Session = Depends(get_db)):

    profile = db.query(BeautyProfile).first()

    if profile is None:
        raise HTTPException(
            status_code=404,
            detail="Profile not found"
        )

    db.delete(profile)
    db.commit()

    return {"message": "Beauty profile deleted successfully"}
