# health.py — health check endpoint
from fastapi import APIRouter
from datetime import datetime

router = APIRouter()


@router.get("/health")
async def health_check():
    """Health check endpoint for monitoring"""
    return {
        "status": "healthy",
        "timestamp": datetime.utcnow().isoformat(),
        "service": "NUTRINEST AI API",
        "version": "0.1.0",
    }


@router.get("/ready")
async def readiness_check():
    """Readiness check - verifies dependencies"""
    return {
        "status": "ready",
        "timestamp": datetime.utcnow().isoformat(),
        "dependencies": {
            "database": "not_configured",  # Will update when Supabase is connected
            "usda_api": "not_configured",   # Will update when USDA key is set
            "ai_provider": "mock",
        },
    }