
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

# Database
from app.database.database import engine, Base

# Models
from app.models.profile import BeautyProfile
from app.models.product import Product

# Routes
from app.routes.profile import router as profile_router
from app.routes.product import router as product_router


# Create database tables
Base.metadata.create_all(bind=engine)


# Initialize FastAPI
app = FastAPI(
    title="GlowLog API",
    description="Personal Beauty and Product Intelligence Platform",
    version="1.0.0"
)


# Frontend communication
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Register API routes
app.include_router(profile_router)
app.include_router(product_router)


# Home endpoint
@app.get("/")
def home():
    return {
        "message": "Welcome to GlowLog API!",
        "status": "Running",
        "application": "GlowLog"
    }


# Health check endpoint
@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": "GlowLog Backend"
    }
