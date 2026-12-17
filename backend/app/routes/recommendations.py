# recommendations.py — personalized meal recommendation endpoints
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from typing import List, Optional, Literal
from app.config import settings

router = APIRouter()


# Request/Response models
class UserProfile(BaseModel):
    age: int = Field(..., ge=10, le=100)
    gender: Literal["male", "female", "other"]
    height_cm: float = Field(..., gt=0)
    weight_kg: float = Field(..., gt=0)
    activity_level: Literal["sedentary", "light", "moderate", "active", "very_active"]
    diet_preference: Literal["vegetarian", "non_vegetarian", "vegan", "eggetarian"]
    fitness_goal: Literal["weight_loss", "weight_gain", "maintain"]
    health_conditions: List[str] = []
    allergies: List[str] = []
    dietary_restrictions: str = ""


class MealItem(BaseModel):
    food: str
    portion: str
    calories: float
    protein: float
    carbs: float
    fat: float
    explanation: str = ""


class MealPlan(BaseModel):
    meal_type: str
    items: List[MealItem]
    total_calories: float
    total_protein: float
    total_carbs: float
    total_fat: float


class RecommendationResponse(BaseModel):
    daily_calories: int
    macros: dict
    meals: List[MealPlan]
    foods_to_prefer: List[str]
    foods_to_limit: List[str]
    guidance: List[str]


@router.post("/meal-plan", response_model=RecommendationResponse)
async def generate_meal_plan(profile: UserProfile):
    """
    Generate personalized meal plan based on user profile.
    This is a rule-based implementation for Phase 3.
    Phase 7 will integrate AI for explanations and USDA data for nutrients.
    """
    # Calculate BMR using Mifflin-St Jeor equation
    if profile.gender == "male":
        bmr = 10 * profile.weight_kg + 6.25 * profile.height_cm - 5 * profile.age + 5
    else:
        bmr = 10 * profile.weight_kg + 6.25 * profile.height_cm - 5 * profile.age - 161

    # Activity multipliers
    activity_multipliers = {
        "sedentary": 1.2,
        "light": 1.375,
        "moderate": 1.55,
        "active": 1.725,
        "very_active": 1.9,
    }
    tdee = bmr * activity_multipliers[profile.activity_level]

    # Adjust for fitness goal
    goal_adjustments = {
        "weight_loss": -500,
        "maintain": 0,
        "weight_gain": 500,
    }
    daily_calories = int(tdee + goal_adjustments[profile.fitness_goal])
    daily_calories = max(1200, min(daily_calories, 3500))  # Safety bounds

    # Macro distribution based on goal
    if profile.fitness_goal == "weight_loss":
        protein_pct, carb_pct, fat_pct = 0.30, 0.40, 0.30
    elif profile.fitness_goal == "weight_gain":
        protein_pct, carb_pct, fat_pct = 0.25, 0.50, 0.25
    else:
        protein_pct, carb_pct, fat_pct = 0.25, 0.45, 0.30

    macros = {
        "protein": round(daily_calories * protein_pct / 4),
        "carbs": round(daily_calories * carb_pct / 4),
        "fat": round(daily_calories * fat_pct / 9),
    }

    # Generate meal plan (simplified - Phase 7 will use USDA data)
    meals = _generate_meal_plan(profile, daily_calories, macros)

    # Dietary preference filtering
    prefer, limit = _get_dietary_guidance(profile)

    # General guidance
    guidance = [
        "Eat protein at every meal to support muscle retention.",
        "Spread carbs around workouts for energy and recovery.",
        "Aim for 25-30g fiber daily from whole foods.",
        "Hydrate with 2.5-3L water daily; more on training days.",
        "Limit added sugars to <25g/day (WHO guideline).",
        "Cook at home when possible to control ingredients.",
        "Listen to hunger/fullness cues — stop at 80% full.",
    ]

    return RecommendationResponse(
        daily_calories=daily_calories,
        macros=macros,
        meals=meals,
        foods_to_prefer=prefer,
        foods_to_limit=limit,
        guidance=guidance,
    )


def _generate_meal_plan(profile: UserProfile, calories: int, macros: dict) -> List[MealPlan]:
    """Generate 5-meal plan based on profile and macros."""
    # Calorie distribution: Breakfast 25%, Snack 10%, Lunch 30%, Snack 10%, Dinner 25%
    meal_calories = {
        "Breakfast": round(calories * 0.25),
        "Morning Snack": round(calories * 0.10),
        "Lunch": round(calories * 0.30),
        "Evening Snack": round(calories * 0.10),
        "Dinner": round(calories * 0.25),
    }

    # Simplified meal templates - Phase 7 will use USDA + AI
    templates = {
        "vegetarian": {
            "Breakfast": [
                {"food": "Greek Yogurt (2%)", "portion": "200g", "calories": 120, "protein": 20, "carbs": 8, "fat": 2},
                {"food": "Rolled Oats", "portion": "50g", "calories": 190, "protein": 7, "carbs": 32, "fat": 3},
                {"food": "Mixed Berries", "portion": "100g", "calories": 45, "protein": 1, "carbs": 11, "fat": 0},
            ],
            "Morning Snack": [
                {"food": "Apple", "portion": "1 medium", "calories": 95, "protein": 0, "carbs": 25, "fat": 0},
                {"food": "Almond Butter", "portion": "15g", "calories": 90, "protein": 2, "carbs": 3, "fat": 8},
            ],
            "Lunch": [
                {"food": "Quinoa (cooked)", "portion": "150g", "calories": 180, "protein": 6, "carbs": 32, "fat": 3},
                {"food": "Chickpeas (cooked)", "portion": "100g", "calories": 164, "protein": 9, "carbs": 27, "fat": 3},
                {"food": "Mixed Vegetables", "portion": "200g", "calories": 50, "protein": 2, "carbs": 10, "fat": 0},
                {"food": "Olive Oil", "portion": "10ml", "calories": 90, "protein": 0, "carbs": 0, "fat": 10},
            ],
            "Evening Snack": [
                {"food": "Protein Powder", "portion": "30g", "calories": 120, "protein": 27, "carbs": 1, "fat": 1},
                {"food": "Banana", "portion": "1 small", "calories": 90, "protein": 1, "carbs": 23, "fat": 0},
            ],
            "Dinner": [
                {"food": "Lentils (cooked)", "portion": "150g", "calories": 170, "protein": 13, "carbs": 30, "fat": 1},
                {"food": "Brown Rice (cooked)", "portion": "120g", "calories": 135, "protein": 3, "carbs": 28, "fat": 1},
                {"food": "Broccoli (steamed)", "portion": "100g", "calories": 35, "protein": 3, "carbs": 7, "fat": 0},
            ],
        },
        "non_vegetarian": {
            "Breakfast": [
                {"food": "Eggs (boiled)", "portion": "2 large", "calories": 156, "protein": 13, "carbs": 1, "fat": 10},
                {"food": "Whole Wheat Toast", "portion": "2 slices", "calories": 138, "protein": 6, "carbs": 24, "fat": 2},
                {"food": "Avocado", "portion": "50g", "calories": 80, "protein": 1, "carbs": 4, "fat": 7},
            ],
            "Morning Snack": [
                {"food": "Greek Yogurt", "portion": "170g", "calories": 100, "protein": 17, "carbs": 6, "fat": 2},
            ],
            "Lunch": [
                {"food": "Chicken Breast (grilled)", "portion": "150g", "calories": 248, "protein": 46, "carbs": 0, "fat": 5},
                {"food": "Quinoa (cooked)", "portion": "100g", "calories": 120, "protein": 4, "carbs": 22, "fat": 2},
                {"food": "Mixed Vegetables", "portion": "200g", "calories": 50, "protein": 2, "carbs": 10, "fat": 0},
                {"food": "Olive Oil", "portion": "10ml", "calories": 90, "protein": 0, "carbs": 0, "fat": 10},
            ],
            "Evening Snack": [
                {"food": "Protein Powder", "portion": "30g", "calories": 120, "protein": 27, "carbs": 1, "fat": 1},
            ],
            "Dinner": [
                {"food": "Salmon (baked)", "portion": "150g", "calories": 312, "protein": 30, "carbs": 0, "fat": 20},
                {"food": "Sweet Potato (baked)", "portion": "150g", "calories": 130, "protein": 2, "carbs": 30, "fat": 0},
                {"food": "Asparagus (roasted)", "portion": "100g", "calories": 20, "protein": 2, "carbs": 4, "fat": 0},
            ],
        },
        "vegan": {
            "Breakfast": [
                {"food": "Tofu Scramble", "portion": "150g", "calories": 120, "protein": 12, "carbs": 4, "fat": 7},
                {"food": "Whole Wheat Toast", "portion": "2 slices", "calories": 138, "protein": 6, "carbs": 24, "fat": 2},
                {"food": "Spinach", "portion": "50g", "calories": 12, "protein": 1, "carbs": 2, "fat": 0},
            ],
            "Morning Snack": [
                {"food": "Apple", "portion": "1 medium", "calories": 95, "protein": 0, "carbs": 25, "fat": 0},
                {"food": "Peanut Butter", "portion": "15g", "calories": 90, "protein": 4, "carbs": 3, "fat": 8},
            ],
            "Lunch": [
                {"food": "Lentils (cooked)", "portion": "150g", "calories": 170, "protein": 13, "carbs": 30, "fat": 1},
                {"food": "Brown Rice (cooked)", "portion": "100g", "calories": 111, "protein": 3, "carbs": 23, "fat": 1},
                {"food": "Mixed Vegetables", "portion": "200g", "calories": 50, "protein": 2, "carbs": 10, "fat": 0},
                {"food": "Tahini", "portion": "15g", "calories": 90, "protein": 3, "carbs": 3, "fat": 8},
            ],
            "Evening Snack": [
                {"food": "Vegan Protein Powder", "portion": "30g", "calories": 120, "protein": 24, "carbs": 2, "fat": 2},
            ],
            "Dinner": [
                {"food": "Tempeh (grilled)", "portion": "100g", "calories": 192, "protein": 19, "carbs": 9, "fat": 11},
                {"food": "Quinoa (cooked)", "portion": "100g", "calories": 120, "protein": 4, "carbs": 22, "fat": 2},
                {"food": "Broccoli (steamed)", "portion": "100g", "calories": 35, "protein": 3, "carbs": 7, "fat": 0},
            ],
        },
        "eggetarian": {
            "Breakfast": [
                {"food": "Eggs (boiled)", "portion": "2 large", "calories": 156, "protein": 13, "carbs": 1, "fat": 10},
                {"food": "Greek Yogurt", "portion": "150g", "calories": 90, "protein": 15, "carbs": 5, "fat": 2},
                {"food": "Oats", "portion": "40g", "calories": 150, "protein": 5, "carbs": 27, "fat": 2},
            ],
            "Morning Snack": [
                {"food": "Fruit", "portion": "1 medium", "calories": 95, "protein": 1, "carbs": 25, "fat": 0},
            ],
            "Lunch": [
                {"food": "Paneer (grilled)", "portion": "100g", "calories": 265, "protein": 18, "carbs": 1, "fat": 21},
                {"food": "Brown Rice", "portion": "100g", "calories": 111, "protein": 3, "carbs": 23, "fat": 1},
                {"food": "Mixed Vegetables", "portion": "200g", "calories": 50, "protein": 2, "carbs": 10, "fat": 0},
            ],
            "Evening Snack": [
                {"food": "Boiled Egg", "portion": "1 large", "calories": 78, "protein": 6, "carbs": 1, "fat": 5},
            ],
            "Dinner": [
                {"food": "Dal (lentils)", "portion": "150g", "calories": 170, "protein": 13, "carbs": 30, "fat": 1},
                {"food": "Roti (whole wheat)", "portion": "2 medium", "calories": 140, "protein": 5, "carbs": 30, "fat": 2},
                {"food": "Vegetable Curry", "portion": "150g", "calories": 80, "protein": 2, "carbs": 15, "fat": 3},
            ],
        },
    }

    template = templates.get(profile.diet_preference, templates["vegetarian"])
    meal_plans = []

    for meal_type, target_cals in meal_calories.items():
        items_data = template.get(meal_type, template["Breakfast"])
        items = []
        for item in items_data:
            items.append(MealItem(
                food=item["food"],
                portion=item["portion"],
                calories=item["calories"],
                protein=item["protein"],
                carbs=item["carbs"],
                fat=item["fat"],
                explanation=f"Provides {item['protein']}g protein, {item['carbs']}g carbs, {item['fat']}g fat",
            ))

        total_cals = sum(i.calories for i in items)
        total_prot = sum(i.protein for i in items)
        total_carbs = sum(i.carbs for i in items)
        total_fat = sum(i.fat for i in items)

        meal_plans.append(MealPlan(
            meal_type=meal_type,
            items=items,
            total_calories=total_cals,
            total_protein=total_prot,
            total_carbs=total_carbs,
            total_fat=total_fat,
        ))

    return meal_plans


def _get_dietary_guidance(profile: UserProfile):
    """Generate foods to prefer/limit based on profile."""
    prefer = [
        "Whole grains (oats, quinoa, brown rice, whole wheat)",
        "Legumes (lentils, chickpeas, beans, peas)",
        "Leafy greens & colorful vegetables",
        "Healthy fats (nuts, seeds, olive oil, avocado)",
        "Low-glycemic fruits (berries, apples, citrus)",
    ]
    limit = [
        "Refined grains (white bread, white rice, pastries)",
        "Added sugars (soda, candy, sweetened yogurt)",
        "Processed meats (sausages, bacon, deli meats)",
        "Fried foods & trans fats",
        "Excess sodium (packaged snacks, canned soups)",
    ]

    if profile.diet_preference == "vegetarian":
        prefer.extend([
            "Greek yogurt, cottage cheese, eggs for protein",
            "Tofu, tempeh, seitan as meat alternatives",
        ])
    elif profile.diet_preference == "vegan":
        prefer.extend([
            "Tofu, tempeh, seitan, legumes for protein",
            "Nutritional yeast for B12 (fortified)",
            "Algae oil for Omega-3",
        ])
        limit.append("Animal products")
    elif profile.diet_preference == "non_vegetarian":
        prefer.extend([
            "Lean meats (chicken breast, turkey, fish)",
            "Fatty fish (salmon, sardines) for Omega-3",
        ])
    elif profile.diet_preference == "eggetarian":
        prefer.extend([
            "Eggs, dairy for complete protein",
            "Legumes and dairy combination",
        ])

    # Allergy-based limits
    for allergy in profile.allergies:
        limit.append(f"All foods containing {allergy}")

    return prefer, limit