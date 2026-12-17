# nutrition.py — USDA food search and nutrition info endpoints
from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel
from typing import List, Optional
from app.services.usda import search_foods, get_food_nutrients
from app.config import settings

router = APIRouter()


class FoodSearchResult(BaseModel):
    fdc_id: int
    description: str
    data_type: str
    food_category: Optional[str] = None


class NutrientInfo(BaseModel):
    nutrient_id: int
    name: str
    unit_name: str
    value: float


class FoodNutrientsResponse(BaseModel):
    fdc_id: int
    description: str
    nutrients: List[NutrientInfo]


@router.get("/search", response_model=List[FoodSearchResult])
async def search_food(
    query: str = Query(..., min_length=2, description="Food search query"),
    page_size: int = Query(20, ge=1, le=50),
    page_number: int = Query(1, ge=1),
):
    """
    Search USDA FoodData Central for foods.
    Requires USDA_API_KEY in environment.
    """
    if not settings.usda_api_key:
        raise HTTPException(
            status_code=503,
            detail="USDA API not configured. Set USDA_API_KEY in environment.",
        )

    try:
        results = await search_foods(
            query=query,
            api_key=settings.usda_api_key,
            page_size=page_size,
            page_number=page_number,
        )
        return results
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Search failed: {str(e)}")


@router.get("/{fdc_id}", response_model=FoodNutrientsResponse)
async def get_nutrition(fdc_id: int):
    """
    Get detailed nutrient information for a specific food by FDC ID.
    """
    if not settings.usda_api_key:
        raise HTTPException(
            status_code=503,
            detail="USDA API not configured. Set USDA_API_KEY in environment.",
        )

    try:
        food = await get_food_nutrients(fdc_id=fdc_id, api_key=settings.usda_api_key)
        if not food:
            raise HTTPException(status_code=404, detail="Food not found")
        return food
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch nutrition: {str(e)}")