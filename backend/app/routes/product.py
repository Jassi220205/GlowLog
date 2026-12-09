
from datetime import date

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.models.product import Product
from app.models.profile import BeautyProfile
from app.schemas.product import (
    ProductCreate,
    ProductUpdate,
    ProductResponse
)

router = APIRouter(prefix="/api/products", tags=["Products"])

VALID_USAGE_STATUSES = {
    "want_to_try",
    "currently_using",
    "completed"
}

VALID_COMPLETION_DECISIONS = {
    "repurchase",
    "quit",
    "undecided"
}


def split_ingredients(value):
    """Convert comma/semicolon/newline-separated text into normalized terms."""
    if not value:
        return []

    return [
        item.strip().lower()
        for item in value.replace(";", ",").replace("\n", ",").split(",")
        if item.strip()
    ]


# ---------------- CREATE PRODUCT ----------------

@router.post("/", response_model=ProductResponse)
def create_product(
    product_data: ProductCreate,
    db: Session = Depends(get_db)
):
    product = Product(**product_data.model_dump())

    db.add(product)
    db.commit()
    db.refresh(product)

    return product


# ---------------- GET ALL PRODUCTS ----------------

@router.get("/", response_model=list[ProductResponse])
def get_products(db: Session = Depends(get_db)):
    return (
        db.query(Product)
        .order_by(Product.created_at.desc())
        .all()
    )


# ---------------- SUITABILITY ANALYSIS ----------------

@router.get("/{product_id}/suitability")
def analyze_product_suitability(
    product_id: int,
    db: Session = Depends(get_db)
):
    product = (
        db.query(Product)
        .filter(Product.id == product_id)
        .first()
    )

    if not product:
        raise HTTPException(
            status_code=404,
            detail="Product not found"
        )

    profile = db.query(BeautyProfile).first()

    if not profile:
        raise HTTPException(
            status_code=404,
            detail="Create your Beauty Profile before analyzing products"
        )

    reasons = []
    warnings = []
    missing_information = []

    # 1. Ingredient preference check
    avoided_ingredients = split_ingredients(
        profile.avoid_ingredients
    )

    product_ingredients = split_ingredients(
        product.ingredients
    )

    ingredient_matches = [
        ingredient
        for ingredient in avoided_ingredients
        if any(
            ingredient in product_ingredient
            or product_ingredient in ingredient
            for product_ingredient in product_ingredients
        )
    ]

    if ingredient_matches:
        warnings.append(
            "Potential matches with ingredients you chose to avoid: "
            + ", ".join(ingredient_matches)
        )
    elif not product.ingredients:
        missing_information.append(
            "Product ingredient information is missing."
        )
    elif not avoided_ingredients:
        reasons.append(
            "No ingredients-to-avoid preferences are listed in your profile."
        )
    else:
        reasons.append(
            "No matches found against your listed ingredient preferences."
        )

    # 2. Skin type comparison
    product_skin_types = [
        item.lower()
        for item in (product.suitable_skin_types or [])
    ]

    user_skin_type = (profile.skin_type or "").lower()

    if not product_skin_types:
        missing_information.append(
            "Suitable skin types have not been provided for this product."
        )
    elif "all" in product_skin_types or user_skin_type in product_skin_types:
        reasons.append(
            "The product's listed skin types include your profile skin type."
        )
    else:
        warnings.append(
            "Your skin type is not included in the product's listed suitable skin types."
        )

    # 3. Skin concern comparison
    product_concerns = {
        item.lower()
        for item in (product.target_concerns or [])
    }

    user_concerns = {
        item.lower()
        for item in (profile.concerns or [])
    }

    if not product_concerns:
        missing_information.append(
            "Product target concerns have not been provided."
        )
    elif user_concerns:
        matching_concerns = product_concerns.intersection(user_concerns)

        if matching_concerns:
            reasons.append(
                "The product lists concerns matching your profile: "
                + ", ".join(sorted(matching_concerns))
            )
        else:
            reasons.append(
                "No overlap found between the product's listed target concerns and your profile."
            )
    else:
        missing_information.append(
            "No skin concerns are listed in your Beauty Profile."
        )

    # 4. Fragrance preference comparison
    product_fragrances = {
        item.lower()
        for item in (product.fragrance_notes or [])
    }

    user_fragrances = {
        item.lower()
        for item in (profile.fragrances or [])
    }

    if not product_fragrances:
        missing_information.append(
            "Product fragrance information has not been provided."
        )
    elif user_fragrances:
        matching_fragrances = product_fragrances.intersection(
            user_fragrances
        )

        if matching_fragrances:
            reasons.append(
                "The product has fragrance notes matching your preferences: "
                + ", ".join(sorted(matching_fragrances))
            )
        else:
            reasons.append(
                "No overlap found with your listed fragrance preferences."
            )
    else:
        missing_information.append(
            "No fragrance preferences are listed in your Beauty Profile."
        )

    # 5. Budget comparison
    budget_ranges = {
        "below-1000": (0, 1000),
        "1000-2500": (1000, 2500),
        "2500-5000": (2500, 5000),
        "above-5000": (5000, float("inf"))
    }

    budget = profile.monthly_budget or "flexible"

    if product.price is None:
        missing_information.append(
            "Product price has not been provided."
        )
    elif budget == "flexible":
        reasons.append(
            "Your budget preference is flexible."
        )
    elif budget in budget_ranges:
        lower, upper = budget_ranges[budget]

        if lower <= product.price <= upper:
            reasons.append(
                "Product price falls within your selected budget band."
            )
        else:
            warnings.append(
                "Product price falls outside your selected budget band. "
                "This is an approximate comparison with your monthly budget preference."
            )

    # 6. Overall result
    if warnings:
        status = "Needs Review"
    elif missing_information:
        status = "Insufficient Information"
    else:
        status = "Good Profile Match"

    return {
        "product_id": product.id,
        "product_name": product.product_name,
        "status": status,
        "reasons": reasons,
        "warnings": warnings,
        "missing_information": missing_information,
        "disclaimer": (
            "This is a rule-based comparison with your saved preferences. "
            "It does not establish clinical suitability or guarantee product safety."
        )
    }


# ---------------- GET SINGLE PRODUCT ----------------

@router.get("/{product_id}", response_model=ProductResponse)
def get_product(
    product_id: int,
    db: Session = Depends(get_db)
):
    product = (
        db.query(Product)
        .filter(Product.id == product_id)
        .first()
    )

    if not product:
        raise HTTPException(
            status_code=404,
            detail="Product not found"
        )

    return product


# ---------------- UPDATE PRODUCT ----------------

@router.patch("/{product_id}", response_model=ProductResponse)
def update_product(
    product_id: int,
    product_data: ProductUpdate,
    db: Session = Depends(get_db)
):
    product = (
        db.query(Product)
        .filter(Product.id == product_id)
        .first()
    )

    if not product:
        raise HTTPException(
            status_code=404,
            detail="Product not found"
        )

    updates = product_data.model_dump(exclude_unset=True)

    if (
        "usage_status" in updates
        and updates["usage_status"] not in VALID_USAGE_STATUSES
    ):
        raise HTTPException(
            status_code=400,
            detail="Invalid usage status"
        )

    if (
        "completion_decision" in updates
        and updates["completion_decision"] is not None
        and updates["completion_decision"] not in VALID_COMPLETION_DECISIONS
    ):
        raise HTTPException(
            status_code=400,
            detail="Invalid completion decision"
        )

    if (
        "starting_quantity" in updates
        and updates["starting_quantity"] is not None
        and updates["starting_quantity"] <= 0
    ):
        raise HTTPException(
            status_code=400,
            detail="Starting quantity must be greater than zero"
        )

    start_date = updates.get("start_date", product.start_date)
    completion_date = updates.get(
        "completion_date",
        product.completion_date
    )

    if (
        start_date
        and completion_date
        and completion_date < start_date
    ):
        raise HTTPException(
            status_code=400,
            detail="Completion date cannot be before start date"
        )

    if (
        "usage_status" in updates
        and updates["usage_status"] != "completed"
    ):
        updates["completion_decision"] = None
        updates["completion_date"] = None

    for field, value in updates.items():
        setattr(product, field, value)

    db.commit()
    db.refresh(product)

    return product


# ---------------- TOGGLE FAVOURITE ----------------

@router.patch("/{product_id}/favourite", response_model=ProductResponse)
def toggle_favourite(
    product_id: int,
    db: Session = Depends(get_db)
):
    product = (
        db.query(Product)
        .filter(Product.id == product_id)
        .first()
    )

    if not product:
        raise HTTPException(
            status_code=404,
            detail="Product not found"
        )

    product.is_favourite = not product.is_favourite

    db.commit()
    db.refresh(product)

    return product


# ---------------- COMPLETE PRODUCT ----------------

@router.patch("/{product_id}/complete", response_model=ProductResponse)
def complete_product(
    product_id: int,
    decision: str,
    db: Session = Depends(get_db)
):
    if decision not in VALID_COMPLETION_DECISIONS:
        raise HTTPException(
            status_code=400,
            detail="Decision must be repurchase, quit, or undecided"
        )

    product = (
        db.query(Product)
        .filter(Product.id == product_id)
        .first()
    )

    if not product:
        raise HTTPException(
            status_code=404,
            detail="Product not found"
        )

    product.usage_status = "completed"
    product.completion_decision = decision

    if not product.completion_date:
        product.completion_date = date.today()

    db.commit()
    db.refresh(product)

    return product


# ---------------- DELETE PRODUCT ----------------

@router.delete("/{product_id}")
def delete_product(
    product_id: int,
    db: Session = Depends(get_db)
):
    product = (
        db.query(Product)
        .filter(Product.id == product_id)
        .first()
    )

    if not product:
        raise HTTPException(
            status_code=404,
            detail="Product not found"
        )

    db.delete(product)
    db.commit()

    return {
        "message": "Product deleted successfully",
        "product_id": product_id
    }


# ---------------- PRODUCT INSIGHTS ----------------

@router.get("/insights/summary")
def get_product_insights(db: Session = Depends(get_db)):
    products = db.query(Product).all()

    total_products = len(products)

    want_to_try = sum(
        1 for p in products if p.usage_status == "want_to_try"
    )

    currently_using = sum(
        1 for p in products if p.usage_status == "currently_using"
    )

    completed = sum(
        1 for p in products if p.usage_status == "completed"
    )

    favourites = sum(
        1 for p in products if p.is_favourite
    )

    repurchase = sum(
        1 for p in products if p.completion_decision == "repurchase"
    )

    quit_count = sum(
        1 for p in products if p.completion_decision == "quit"
    )

    undecided = sum(
        1 for p in products if p.completion_decision == "undecided"
    )

    durations = []

    for product in products:
        if product.start_date and product.completion_date:
            duration = (
                product.completion_date - product.start_date
            ).days + 1

            if duration > 0:
                durations.append(duration)

    average_duration = (
        round(sum(durations) / len(durations), 1)
        if durations else 0
    )

    return {
        "total_products": total_products,
        "want_to_try": want_to_try,
        "currently_using": currently_using,
        "completed": completed,
        "favourites": favourites,
        "repurchase": repurchase,
        "quit": quit_count,
        "undecided": undecided,
        "average_usage_days": average_duration
    }
