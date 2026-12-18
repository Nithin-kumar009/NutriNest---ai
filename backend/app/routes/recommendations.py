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

    # Get condition-specific meal templates
    templates = _get_condition_templates(profile)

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


def _get_condition_templates(profile: UserProfile) -> dict:
    """Get meal templates adjusted for health conditions."""
    conditions = set(profile.health_conditions or [])

    # Base templates
    base_templates = {
        "vegetarian": { ... },  # existing vegetarian template
        "non_vegetarian": { ... },  # existing non_vegetarian template
        "vegan": { ... },  # existing vegan template
        "eggetarian": { ... },  # existing eggetarian template
    }

    # Condition-specific modifications
    if "diabetes_type2" in conditions:
        # Lower carb, higher fiber, lower GI foods
        base_templates = _apply_diabetes_modifications(base_templates)
    if "hypertension" in conditions:
        # Lower sodium, DASH diet principles
        base_templates = _apply_hypertension_modifications(base_templates)
    if "high_cholesterol" in conditions:
        # Lower saturated fat, more soluble fiber
        base_templates = _apply_cholesterol_modifications(base_templates)
    if "thyroid_hypo" in conditions:
        # Adequate iodine, selenium, limit goitrogens
        base_templates = _apply_hypothyroid_modifications(base_templates)
    if "pcos" in conditions:
        # Low GI, anti-inflammatory, balanced macros
        base_templates = _apply_pcos_modifications(base_templates)
    if "kidney_disease" in conditions:
        # Controlled protein, potassium, phosphorus
        base_templates = _apply_kidney_modifications(base_templates)
    if "gout" in conditions:
        # Low purine foods
        base_templates = _apply_gout_modifications(base_templates)

    return base_templates


def _apply_diabetes_modifications(templates: dict) -> dict:
    """Lower GI, controlled carbs, higher fiber."""
    for diet in templates:
        # Breakfast: replace high GI with low GI
        templates[diet]["Breakfast"] = [
            {"food": "Steel-cut oats with chia seeds", "portion": "60g dry", "calories": 220, "protein": 8, "carbs": 38, "fat": 4},
            {"food": "Greek yogurt (unsweetened)", "portion": "150g", "calories": 90, "protein": 16, "carbs": 5, "fat": 1},
            {"food": "Berries (mixed)", "portion": "100g", "calories": 45, "protein": 1, "carbs": 11, "fat": 0},
        ]
        # Lunch: more fiber, controlled portions
        templates[diet]["Lunch"] = [
            {"food": "Brown rice (limited)", "portion": "100g cooked", "calories": 110, "protein": 2, "carbs": 23, "fat": 1},
            {"food": "Moong dal (green gram)", "portion": "150g cooked", "calories": 170, "protein": 12, "carbs": 30, "fat": 1},
            {"food": "Bitter gourd sabzi", "portion": "100g", "calories": 40, "protein": 2, "carbs": 6, "fat": 2},
            {"food": "Methi thepla (fenugreek flatbread)", "portion": "1 medium (40g)", "calories": 120, "protein": 4, "carbs": 20, "fat": 3},
            {"food": "Cucumber raita", "portion": "100g", "calories": 50, "protein": 3, "carbs": 4, "fat": 2},
        ]
        # Dinner: light, early
        templates[diet]["Dinner"] = [
            {"food": "Multigrain roti", "portion": "1 medium (40g)", "calories": 100, "protein": 4, "carbs": 20, "fat": 2},
            {"food": "Lauki chana dal (bottle gourd lentils)", "portion": "150g", "calories": 140, "protein": 8, "carbs": 18, "fat": 3},
            {"food": "Stir-fried greens", "portion": "100g", "calories": 40, "protein": 2, "carbs": 5, "fat": 2},
        ]
    return templates


def _apply_hypertension_modifications(templates: dict) -> dict:
    """DASH diet: low sodium, high potassium, magnesium, calcium."""
    for diet in templates:
        # Replace high sodium items
        for meal in templates[diet]:
            templates[diet][meal] = [
                {"food": item["food"].replace("pickle", "fresh vegetables").replace("papad", "roasted makhana").replace("salted", "unsalted"),
                 "portion": item["portion"],
                 "calories": item["calories"],
                 "protein": item["protein"],
                 "carbs": item["carbs"],
                 "fat": min(item["fat"], 5)}  # limit fat
            for item in templates[diet][meal]
        ]
        # Add potassium-rich foods
        templates[diet]["Breakfast"].append({"food": "Banana", "portion": "1 small", "calories": 90, "protein": 1, "carbs": 23, "fat": 0})
        templates[diet]["Lunch"].append({"food": "Spinach dal", "portion": "100g", "calories": 80, "protein": 6, "carbs": 12, "fat": 2})
        templates[diet]["Dinner"].append({"food": "Sweet potato (boiled)", "portion": "100g", "calories": 90, "protein": 2, "carbs": 21, "fat": 0})
    return templates


def _apply_cholesterol_modifications(templates: dict) -> dict:
    """Lower saturated fat, add soluble fiber."""
    for diet in templates:
        for meal in templates[diet]:
            templates[diet][meal] = [
                {**item, "fat": min(item["fat"], 4), "food": item["food"].replace("paneer", "tofu").replace("ghee", "olive oil").replace("full-fat", "low-fat")}
                for item in templates[diet][meal]
            ]
        # Add soluble fiber sources
        templates[diet]["Breakfast"].append({"food": "Oats with psyllium husk", "portion": "50g", "calories": 190, "protein": 7, "carbs": 32, "fat": 3})
        templates[diet]["Lunch"].append({"food": "Oats khichdi", "portion": "150g", "calories": 180, "protein": 8, "carbs": 30, "fat": 2})
        templates[diet]["Dinner"].append({"food": "Barley khichdi", "portion": "150g", "calories": 160, "protein": 6, "carbs": 30, "fat": 2})
    return templates


def _apply_hypothyroid_modifications(templates: dict) -> dict:
    """Adequate iodine, selenium; limit raw goitrogens."""
    for diet in templates:
        # Add iodine-rich foods
        templates[diet]["Lunch"].append({"food": "Seaweed salad", "portion": "20g", "calories": 15, "protein": 1, "carbs": 2, "fat": 0})
        templates[diet]["Dinner"].append({"food": "Fish (if non-veg) / iodized salt in cooking", "portion": "5g salt equivalent", "calories": 0, "protein": 0, "carbs": 0, "fat": 0})
        # Limit raw cruciferous
        for meal in ["Breakfast", "Lunch", "Dinner"]:
            templates[diet][meal] = [
                {**item, "food": item["food"].replace("raw broccoli", "steamed broccoli").replace("raw cauliflower", "steamed cauliflower").replace("raw cabbage", "cooked cabbage")}
                for item in templates[diet][meal]
            ]
    return templates


def _apply_pcos_modifications(templates: dict) -> dict:
    """Low GI, anti-inflammatory, balanced macros."""
    for diet in templates:
        # Focus on low GI, protein at every meal
        for meal in templates[diet]:
            templates[diet][meal] = [
                {**item, "food": item["food"].replace("white rice", "brown rice").replace("white bread", "whole wheat").replace("potato", "sweet potato")}
                for item in templates[diet][meal]
            ]
        # Add anti-inflammatory foods
        templates[diet]["Breakfast"].append({"food": "Turmeric milk (haldi doodh)", "portion": "150ml", "calories": 80, "protein": 4, "carbs": 8, "fat": 3})
        templates[diet]["Lunch"].append({"food": "Quinoa salad with vegetables", "portion": "100g", "calories": 120, "protein": 5, "carbs": 20, "fat": 3})
        templates[diet]["Dinner"].append({"food": "Grilled salmon / tofu with turmeric", "portion": "100g", "calories": 180, "protein": 22, "carbs": 2, "fat": 9})
    return templates


def _apply_kidney_modifications(templates: dict) -> dict:
    """Controlled protein, potassium, phosphorus."""
    for diet in templates:
        for meal in templates[diet]:
            templates[diet][meal] = [
                {**item, "protein": min(item["protein"], 8), "food": item["food"].replace("dal", "limited dal").replace("spinach", "cabbage").replace("tomato", "cucumber").replace("potato", "rice").replace("banana", "apple")}
                for item in templates[diet][meal]
            ]
    return templates


def _apply_gout_modifications(templates: dict) -> dict:
    """Low purine: limit organ meats, certain fish, legumes."""
    for diet in templates:
        for meal in templates[diet]:
            templates[diet][meal] = [
                {**item, "food": item["food"].replace("organ meat", "").replace("anchovies", "").replace("sardines", "").replace("red meat", "chicken").replace("dal", "limited dal")}
                for item in templates[diet][meal]
                if "organ meat" not in item["food"].lower() and "anchovies" not in item["food"].lower() and "sardines" not in item["food"].lower()
            ]
        templates[diet]["Lunch"].append({"food": "Low-fat dairy", "portion": "100g", "calories": 60, "protein": 4, "carbs": 5, "fat": 2})
    return templates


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

    # Get condition-specific meal templates
    templates = _get_condition_templates(profile)
        "vegetarian": {
            "Breakfast": [
                {"food": "Idli (steamed rice cakes)", "portion": "3 medium (120g)", "calories": 180, "protein": 5, "carbs": 36, "fat": 1},
                {"food": "Sambar (lentil vegetable stew)", "portion": "150ml", "calories": 80, "protein": 4, "carbs": 12, "fat": 2},
                {"food": "Coconut chutney", "portion": "30g", "calories": 60, "protein": 1, "carbs": 3, "fat": 5},
                {"food": "Filter coffee (with low-fat milk)", "portion": "150ml", "calories": 60, "protein": 3, "carbs": 5, "fat": 2},
            ],
            "Morning Snack": [
                {"food": "Banana", "portion": "1 medium (120g)", "calories": 105, "protein": 1, "carbs": 27, "fat": 0},
                {"food": "Roasted chana (chickpeas)", "portion": "30g", "calories": 110, "protein": 6, "carbs": 16, "fat": 3},
            ],
            "Lunch": [
                {"food": "Brown rice", "portion": "150g cooked", "calories": 165, "protein": 3, "carbs": 35, "fat": 1},
                {"food": "Toor dal (pigeon pea lentils)", "portion": "150g cooked", "calories": 170, "protein": 11, "carbs": 30, "fat": 1},
                {"food": "Aloo gobi (potato cauliflower curry)", "portion": "150g", "calories": 120, "protein": 3, "carbs": 18, "fat": 5},
                {"food": "Cucumber raita (yogurt cucumber)", "portion": "100g", "calories": 50, "protein": 3, "carbs": 4, "fat": 2},
                {"food": "Ghee", "portion": "5g", "calories": 45, "protein": 0, "carbs": 0, "fat": 5},
            ],
            "Evening Snack": [
                {"food": "Masala chai (with low-fat milk)", "portion": "150ml", "calories": 60, "protein": 3, "carbs": 5, "fat": 2},
                {"food": "Roasted makhana (fox nuts)", "portion": "20g", "calories": 70, "protein": 2, "carbs": 10, "fat": 1},
            ],
            "Dinner": [
                {"food": "Ragi roti (finger millet flatbread)", "portion": "2 medium (80g)", "calories": 160, "protein": 5, "carbs": 30, "fat": 2},
                {"food": "Palak paneer (spinach cottage cheese)", "portion": "150g", "calories": 180, "protein": 12, "carbs": 8, "fat": 10},
                {"food": "Mixed vegetable salad", "portion": "100g", "calories": 40, "protein": 2, "carbs": 6, "fat": 1},
            ],
        },
        "non_vegetarian": {
            "Breakfast": [
                {"food": "Masala omelette (2 eggs with onion, tomato, spices)", "portion": "2 eggs", "calories": 220, "protein": 16, "carbs": 4, "fat": 15},
                {"food": "Whole wheat toast", "portion": "2 slices (60g)", "calories": 140, "protein": 6, "carbs": 26, "fat": 2},
                {"food": "Orange", "portion": "1 medium (130g)", "calories": 60, "protein": 1, "carbs": 15, "fat": 0},
            ],
            "Morning Snack": [
                {"food": "Boiled egg", "portion": "1 large", "calories": 80, "protein": 6, "carbs": 1, "fat": 5},
                {"food": "Apple", "portion": "1 medium", "calories": 95, "protein": 0, "carbs": 25, "fat": 0},
            ],
            "Lunch": [
                {"food": "Brown rice", "portion": "150g cooked", "calories": 165, "protein": 3, "carbs": 35, "fat": 1},
                {"food": "Chicken curry (tomato-onion gravy)", "portion": "150g chicken", "calories": 220, "protein": 30, "carbs": 6, "fat": 9},
                {"food": "Mixed vegetable thoran (stir-fry)", "portion": "150g", "calories": 80, "protein": 3, "carbs": 10, "fat": 3},
                {"food": "Curd (yogurt)", "portion": "100g", "calories": 60, "protein": 4, "carbs": 4, "fat": 3},
            ],
            "Evening Snack": [
                {"food": "Grilled chicken tikka", "portion": "80g", "calories": 150, "protein": 25, "carbs": 2, "fat": 5},
                {"food": "Green chutney", "portion": "20g", "calories": 15, "protein": 1, "carbs": 2, "fat": 1},
            ],
            "Dinner": [
                {"food": "Whole wheat roti", "portion": "2 medium (60g)", "calories": 140, "protein": 5, "carbs": 28, "fat": 2},
                {"food": "Fish curry (kerala style)", "portion": "150g fish", "calories": 200, "protein": 28, "carbs": 4, "fat": 8},
                {"food": "Sautéed beans and carrots", "portion": "100g", "calories": 60, "protein": 2, "carbs": 8, "fat": 2},
            ],
        },
        "vegan": {
            "Breakfast": [
                {"food": "Ragi dosa (finger millet crepe)", "portion": "2 medium (120g)", "calories": 200, "protein": 5, "carbs": 38, "fat": 3},
                {"food": "Tomato chutney", "portion": "50g", "calories": 30, "protein": 1, "carbs": 6, "fat": 0},
                {"food": "Coconut water", "portion": "200ml", "calories": 40, "protein": 1, "carbs": 9, "fat": 0},
            ],
            "Morning Snack": [
                {"food": "Papaya", "portion": "150g", "calories": 65, "protein": 1, "carbs": 16, "fat": 0},
                {"food": "Almonds (soaked)", "portion": "15g", "calories": 90, "protein": 3, "carbs": 3, "fat": 8},
            ],
            "Lunch": [
                {"food": "Brown rice", "portion": "150g cooked", "calories": 165, "protein": 3, "carbs": 35, "fat": 1},
                {"food": "Rajma (kidney bean curry)", "portion": "150g cooked", "calories": 180, "protein": 12, "carbs": 30, "fat": 1},
                {"food": "Baingan bharta (roasted eggplant mash)", "portion": "150g", "calories": 100, "protein": 2, "carbs": 12, "fat": 5},
                {"food": "Cucumber salad with lemon", "portion": "100g", "calories": 20, "protein": 1, "carbs": 4, "fat": 0},
            ],
            "Evening Snack": [
                {"food": "Roasted chana (chickpeas)", "portion": "30g", "calories": 110, "protein": 6, "carbs": 16, "fat": 3},
                {"food": "Tender coconut water", "portion": "200ml", "calories": 40, "protein": 1, "carbs": 9, "fat": 0},
            ],
            "Dinner": [
                {"food": "Jowar roti (sorghum flatbread)", "portion": "2 medium (80g)", "calories": 150, "protein": 4, "carbs": 30, "fat": 1},
                {"food": "Chole (chickpea curry)", "portion": "150g cooked", "calories": 180, "protein": 10, "carbs": 30, "fat": 3},
                {"food": "Stir-fried cabbage with peas", "portion": "100g", "calories": 50, "protein": 2, "carbs": 7, "fat": 2},
            ],
        },
        "eggetarian": {
            "Breakfast": [
                {"food": "Vegetable upma (semolina with vegetables)", "portion": "200g", "calories": 200, "protein": 6, "carbs": 32, "fat": 5},
                {"food": "Boiled eggs", "portion": "2 large", "calories": 160, "protein": 13, "carbs": 1, "fat": 11},
                {"food": "Coconut chutney", "portion": "30g", "calories": 60, "protein": 1, "carbs": 3, "fat": 5},
            ],
            "Morning Snack": [
                {"food": "Greek yogurt (plain)", "portion": "150g", "calories": 90, "protein": 15, "carbs": 5, "fat": 2},
                {"food": "Pomegranate seeds", "portion": "100g", "calories": 80, "protein": 1, "carbs": 18, "fat": 1},
            ],
            "Lunch": [
                {"food": "Brown rice", "portion": "150g cooked", "calories": 165, "protein": 3, "carbs": 35, "fat": 1},
                {"food": "Egg curry (boiled eggs in onion-tomato gravy)", "portion": "2 eggs + gravy", "calories": 200, "protein": 14, "carbs": 8, "fat": 12},
                {"food": "Beetroot poriyal (stir-fry)", "portion": "100g", "calories": 60, "protein": 2, "carbs": 8, "fat": 2},
                {"food": "Curd rice (yogurt rice)", "portion": "100g", "calories": 120, "protein": 5, "carbs": 18, "fat": 3},
            ],
            "Evening Snack": [
                {"food": "Sprouts salad (moong, chana, vegetables)", "portion": "100g", "calories": 80, "protein": 6, "carbs": 12, "fat": 1},
                {"food": "Lemon water", "portion": "200ml", "calories": 5, "protein": 0, "carbs": 1, "fat": 0},
            ],
            "Dinner": [
                {"food": "Whole wheat phulka", "portion": "2 medium (60g)", "calories": 140, "protein": 5, "carbs": 28, "fat": 2},
                {"food": "Soya chunks curry (meal maker)", "portion": "100g", "calories": 160, "protein": 25, "carbs": 10, "fat": 3},
                {"food": "Lauki kofta (bottle gourd dumplings in gravy)", "portion": "150g", "calories": 120, "protein": 4, "carbs": 12, "fat": 6},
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