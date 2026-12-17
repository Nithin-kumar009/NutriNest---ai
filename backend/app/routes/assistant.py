# assistant.py — AI nutrition assistant endpoint
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from typing import List, Optional, Literal
from app.config import settings

router = APIRouter()


class ChatMessage(BaseModel):
    role: Literal["user", "assistant"]
    content: str


class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=2000)
    profile: Optional[dict] = None
    history: List[ChatMessage] = []


class ChatResponse(BaseModel):
    response: str
    disclaimer: str = (
        "This is general nutrition information only. I cannot diagnose conditions, "
        "prescribe treatments, or replace doctors and registered dietitians. "
        "Always consult a qualified healthcare professional for personalized medical advice."
    )


# Simple rule-based responses for Phase 3
# Phase 7 will integrate with a real AI provider
async def generate_response(message: str, profile: Optional[dict] = None) -> str:
    """Generate a response based on message content and user profile."""
    lower = message.lower()

    # Extract profile info
    diet_pref = profile.get("diet_preference", "vegetarian") if profile else "vegetarian"
    fitness_goal = profile.get("fitness_goal", "weight_loss") if profile else "weight_loss"
    allergies = profile.get("allergies", []) if profile else []

    # Greeting
    if any(word in lower for word in ["hi", "hello", "hey", "start"]):
        return (
            "Hello! I'm your NUTRINEST AI nutrition assistant. I can help with meal ideas, "
            "nutrition questions, food alternatives, and general wellness tips. "
            "What would you like to know?"
        )

    # Protein questions
    if "protein" in lower:
        if diet_pref == "vegetarian":
            return (
                "Great protein sources for your vegetarian diet: Greek yogurt (17g/170g), "
                "tofu (8g/100g), lentils (9g/100g), chickpeas (9g/100g), "
                "quinoa (4.4g/100g), eggs (6g each), and tempeh (19g/100g). "
                "Aim to include protein at every meal!"
            )
        elif diet_pref == "vegan":
            return (
                "Vegan protein sources: tofu (8g/100g), tempeh (19g/100g), seitan (25g/100g), "
                "lentils (9g/100g), chickpeas (9g/100g), edamame (11g/100g), "
                "nutritional yeast (8g/2 tbsp), hemp seeds (10g/3 tbsp). "
                "Combine grains + legumes for complete protein."
            )
        else:
            return (
                "High protein foods: chicken breast (31g/100g), fish (20-25g/100g), "
                "eggs (6g each), Greek yogurt (17g/170g), cottage cheese (11g/100g), "
                "tofu (8g/100g), legumes (9g/100g). Aim for 1.6-2.2g protein per kg body weight "
                f"for your {fitness_goal.replace('_', ' ')} goal."
            )

    # Carb questions
    if "carb" in lower:
        return (
            "Focus on complex carbs: oats, quinoa, brown rice, sweet potatoes, "
            "whole wheat bread, legumes. These provide sustained energy and fiber. "
            "Limit refined carbs like white bread, pastries, sugary cereals. "
            "Time more carbs around workouts for energy and recovery."
        )

    # Fat questions
    if "fat" in lower and "fat" not in lower.split("fat")[0][-4:]:  # not "fatal" etc
        return (
            "Healthy fats: olive oil, avocado, nuts, seeds, fatty fish (if non-veg). "
            "1 tbsp olive oil = 14g, 1/2 avocado = 15g, 28g almonds = 14g. "
            "These support hormone function and nutrient absorption. "
            "Limit trans fats and excess saturated fat."
        )

    # Meal ideas
    if any(word in lower for word in ["meal", "recipe", "lunch", "dinner", "breakfast", "food idea"]):
        if "breakfast" in lower:
            return (
                "High-protein breakfast: Greek yogurt (200g) + oats (50g) + berries (100g) + chia (15g). "
                "~380 kcal, 28g protein. Make overnight oats for busy mornings!"
            )
        elif "lunch" in lower:
            return (
                "Quick vegetarian lunch: Quinoa (150g) + chickpeas (100g) + spinach + tomatoes + "
                "cucumber + 10ml olive oil + lemon. ~520 kcal, 22g protein. "
                "Prep grains/legumes in batches!"
            )
        elif "dinner" in lower:
            return (
                "Light dinner: Lentil stir-fry (150g) + brown rice (120g) + broccoli (100g) + "
                "carrots (80g) + 5g ghee. ~350 kcal, 21g protein."
            )
        else:
            return (
                "Meal ideas: (1) Greek yogurt bowl with oats/berries for breakfast, "
                "(2) Quinoa-chickpea bowl for lunch, (3) Lentil stir-fry with rice for dinner, "
                "(4) Apple + almond butter for snack, (5) Protein shake post-workout. "
                "Want a specific meal?"
            )

    # Alternatives/swaps
    if any(word in lower for word in ["alternative", "swap", "replace", "substitute", "instead"]):
        if "egg" in lower:
            return (
                "Egg alternatives: cottage cheese (11g protein/100g), silken tofu blended smooth "
                "(for baking), soy yogurt (4-5g/100g), commercial egg replacers, "
                "flax egg (1 tbsp ground flax + 3 tbsp water), aquafaba (chickpea liquid)."
            )
        if "yogurt" in lower or "greek" in lower:
            return (
                "Greek yogurt alternatives: cottage cheese (11g/100g), skyr (similar profile), "
                "soy yogurt (4-5g/100g), kefir (3g/100ml). For vegans: soy yogurt + hemp seeds."
            )
        if "chicken" in lower or "meat" in lower:
            return (
                "Meat alternatives: firm tofu (8g/100g), tempeh (19g/100g), seitan (25g/100g), "
                "lentils (9g/100g cooked). Combine grains + legumes for complete protein. "
                "Textured vegetable protein (TVP) works well in sauces."
            )
        if "rice" in lower or "quinoa" in lower:
            return (
                "Grain alternatives to rice/quinoa: brown rice, buckwheat (13g protein/100g dry), "
                "millet, barley, farro, bulgur, wild rice. Buckwheat has the highest protein!"
            )
        return (
            "Common swaps: Greek yogurt → cottage cheese; chicken → tofu/tempeh; "
            "white rice → quinoa/brown rice; butter → olive oil/avocado; "
            "sour cream → Greek yogurt; mayo → avocado/hummus. What specific swap?"
        )

    # Hydration
    if any(word in lower for word in ["water", "hydrat", "drink"]):
        return (
            "Aim for 2.5-3L water daily. More on exercise days. "
            "Tips: drink 500ml on waking, 250ml before each meal, carry a bottle. "
            "Herbal tea counts. Limit caffeine to 400mg/day."
        )

    # Supplements
    if any(word in lower for word in ["supplement", "vitamin", "mineral", "omega"]):
        return (
            "Food first! But common gaps: Vitamin D (especially winter), B12 (if vegan), "
            "Omega-3 (algae oil if no fish), Iron (if vegetarian + menstruating), "
            "Magnesium (many are low). Consult a doctor before supplementing — "
            "blood tests can identify actual deficiencies."
        )

    # Weight loss/gain
    if "weight loss" in lower or "lose weight" in lower:
        return (
            "For weight loss: moderate calorie deficit (300-500 kcal), high protein "
            "(1.6-2.2g/kg), strength training 3x/week, cardio 150+ min/week, "
            "sleep 7-9h, manage stress. Aim for 0.5-1% body weight loss per week."
        )
    if "weight gain" in lower or "gain weight" in lower or "build muscle" in lower:
        return (
            "For weight gain/muscle: calorie surplus (300-500 kcal), high protein "
            "(1.6-2.2g/kg), progressive overload strength training 3-4x/week, "
            "adequate carbs for training, sleep 7-9h. Aim for 0.25-0.5% body weight gain per week."
        )

    # Default
    return (
        "I can help with: meal ideas, macro distribution, food swaps, nutrition science, "
        "hydration, supplements (general info), and exercise nutrition. "
        "Try asking: 'High protein vegetarian lunch ideas', 'What carbs before workout?', "
        "'Healthy fat sources', 'Food swap for eggs', 'How much water should I drink?'"
    )


@router.post("/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    """
    Chat with the AI nutrition assistant.
    """
    try:
        response = await generate_response(request.message, request.profile)
        return ChatResponse(response=response)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Chat failed: {str(e)}")