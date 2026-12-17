# usda.py — USDA FoodData Central API client
import httpx
from typing import List, Optional, Dict, Any
from app.config import settings


USDA_BASE_URL = settings.usda_base_url


async def search_foods(
    query: str,
    api_key: str,
    page_size: int = 20,
    page_number: int = 1,
) -> List[Dict[str, Any]]:
    """
    Search USDA FoodData Central for foods matching query.
    Returns list of food items with FDC ID and description.
    """
    url = f"{USDA_BASE_URL}/foods/search"
    params = {
        "query": query,
        "pageSize": page_size,
        "pageNumber": page_number,
        "api_key": api_key,
    }

    async with httpx.AsyncClient(timeout=10.0) as client:
        response = await client.get(url, params=params)
        response.raise_for_status()
        data = response.json()

    foods = data.get("foods", [])
    return [
        {
            "fdc_id": food.get("fdcId"),
            "description": food.get("description"),
            "data_type": food.get("dataType"),
            "food_category": food.get("foodCategory"),
        }
        for food in foods
    ]


async def get_food_nutrients(
    fdc_id: int,
    api_key: str,
) -> Optional[Dict[str, Any]]:
    """
    Get detailed nutrient information for a specific food by FDC ID.
    Returns food with nutrient list.
    """
    url = f"{USDA_BASE_URL}/food/{fdc_id}"
    params = {"api_key": api_key}

    async with httpx.AsyncClient(timeout=10.0) as client:
        response = await client.get(url, params=params)
        if response.status_code == 404:
            return None
        response.raise_for_status()
        food = response.json()

    nutrients = food.get("foodNutrients", [])
    nutrient_list = []
    for n in nutrients:
        nutrient = n.get("nutrient", {})
        nutrient_list.append({
            "nutrient_id": nutrient.get("id"),
            "name": nutrient.get("name"),
            "unit_name": nutrient.get("unitName"),
            "value": n.get("amount"),
        })

    return {
        "fdc_id": food.get("fdcId"),
        "description": food.get("description"),
        "nutrients": nutrient_list,
    }