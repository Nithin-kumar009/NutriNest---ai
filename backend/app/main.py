# main.py — FastAPI application entry point
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routes import health, nutrition, recommendations, exercise, assistant, auth
from app.config import settings


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifespan events"""
    # Startup
    print("Starting NUTRINEST AI backend...")
    yield
    # Shutdown
    print("Shutting down NUTRINEST AI backend...")


app = FastAPI(
    title="NUTRINEST AI API",
    description="Personalized nutrition and diet recommendation API",
    version="0.1.0",
    lifespan=lifespan,
)

# CORS for local development
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(health.router, prefix="/api", tags=["health"])
app.include_router(nutrition.router, prefix="/api/nutrition", tags=["nutrition"])
app.include_router(recommendations.router, prefix="/api/recommendations", tags=["recommendations"])
app.include_router(exercise.router, prefix="/api/exercise", tags=["exercise"])
app.include_router(assistant.router, prefix="/api/assistant", tags=["assistant"])
app.include_router(auth.router, tags=["auth"])


@app.get("/")
async def root():
    return {"message": "NUTRINEST AI API", "version": "0.1.0", "docs": "/docs"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)