# exercise.py — exercise recommendation endpoints
from fastapi import APIRouter
from pydantic import BaseModel, Field
from typing import List, Literal, Optional

router = APIRouter()


class ExerciseProfile(BaseModel):
    age: int = Field(..., ge=10, le=100)
    gender: Literal["male", "female", "other"]
    activity_level: Literal["sedentary", "light", "moderate", "active", "very_active"]
    fitness_goal: Literal["weight_loss", "weight_gain", "maintain"]
    health_conditions: List[str] = []


class ActivityRecommendation(BaseModel):
    category: str
    name: str
    duration: str
    frequency: str
    intensity: str
    calories_per_session: Optional[str] = None
    notes: str
    exercises: Optional[List[str]] = None


class ExerciseResponse(BaseModel):
    overview: dict
    recommendations: List[ActivityRecommendation]
    weekly_schedule: List[dict]
    safety_notes: List[str]


@router.post("/recommendations", response_model=ExerciseResponse)
async def get_exercise_recommendations(profile: ExerciseProfile):
    """
    Generate personalized exercise recommendations based on profile.
    """
    # Determine weekly target based on activity level and goal
    if profile.activity_level == "sedentary":
        weekly_min, weekly_max = 75, 150
    elif profile.activity_level == "light":
        weekly_min, weekly_max = 100, 200
    else:
        weekly_min, weekly_max = 150, 300

    if profile.fitness_goal == "weight_loss":
        weekly_min, weekly_max = weekly_max, weekly_max + 100
    elif profile.fitness_goal == "weight_gain":
        weekly_min, weekly_max = weekly_min, weekly_min + 50

    # Base recommendations
    cardio_activities = [
        ActivityRecommendation(
            category="Cardiovascular",
            name="Brisk Walking",
            duration="30-45 min",
            frequency="5 days/week",
            intensity="Moderate (60-70% max HR)",
            calories_per_session="150-250",
            notes="Low impact, easy to start. Increase pace weekly.",
        ),
        ActivityRecommendation(
            category="Cardiovascular",
            name="Cycling (stationary or outdoor)",
            duration="30-40 min",
            frequency="3 days/week",
            intensity="Moderate-Vigorous",
            calories_per_session="200-350",
            notes="Joint-friendly. Good for variety.",
        ),
        ActivityRecommendation(
            category="Cardiovascular",
            name="Swimming",
            duration="30 min",
            frequency="2 days/week",
            intensity="Moderate",
            calories_per_session="200-300",
            notes="Full-body, zero impact. Excellent if joint issues.",
        ),
    ]

    strength_activities = [
        ActivityRecommendation(
            category="Strength Training",
            name="Full-Body Bodyweight Circuit",
            duration="25-30 min",
            frequency="3 days/week (non-consecutive)",
            intensity="Moderate (RPE 6-7/10)",
            exercises=[
                "Bodyweight Squats: 3×12-15",
                "Push-ups (knees ok): 3×8-12",
                "Glute Bridges: 3×15",
                "Plank: 3×30-45 sec",
                "Bird-Dog: 3×10/side",
                "Standing Rows (band): 3×12",
            ],
            notes="Preserves muscle during weight loss. Progress by adding reps/time.",
        ),
        ActivityRecommendation(
            category="Strength Training",
            name="Dumbbell / Resistance Band Routine",
            duration="30-35 min",
            frequency="2-3 days/week",
            intensity="Moderate",
            exercises=[
                "Goblet Squats: 3×10-12",
                "Dumbbell Rows: 3×10-12",
                "Overhead Press: 3×8-10",
                "Romanian Deadlifts: 3×10-12",
                "Farmer Carry: 3×30 sec",
            ],
            notes="Add when bodyweight becomes easy. Start light, focus on form.",
        ),
    ]

    flexibility_activities = [
        ActivityRecommendation(
            category="Flexibility & Mobility",
            name="Daily Mobility Flow",
            duration="10-15 min",
            frequency="Daily (morning or post-workout)",
            intensity="Low",
            exercises=[
                "Cat-Cow: 1 min",
                "Thread the Needle: 30 sec/side",
                "Hip Circles: 30 sec/side",
                "Ankle Rocks: 30 sec/side",
                "Shoulder Rolls: 1 min",
                "Neck Circles: 30 sec",
            ],
            notes="Improves movement quality, reduces injury risk.",
        ),
        ActivityRecommendation(
            category="Flexibility & Mobility",
            name="Yoga / Stretching Session",
            duration="20-30 min",
            frequency="1-2 days/week",
            intensity="Low",
            notes="Supports recovery and stress management.",
        ),
    ]

    # Adjust based on activity level
    if profile.activity_level == "sedentary":
        cardio_activities[0].frequency = "3 days/week"
        cardio_activities[0].duration = "20-30 min"
        strength_activities[0].frequency = "2 days/week"
    elif profile.activity_level in ["active", "very_active"]:
        cardio_activities[0].frequency = "5-6 days/week"
        strength_activities[0].frequency = "3-4 days/week"
        strength_activities[1].frequency = "3 days/week"

    # Weekly schedule
    weekly_schedule = [
        {"day": "Monday", "focus": "Cardio + Mobility", "details": "Brisk walk 35 min + 10 min mobility"},
        {"day": "Tuesday", "focus": "Strength (Full Body)", "details": "Bodyweight circuit 3×12-15"},
        {"day": "Wednesday", "focus": "Active Recovery", "details": "Walk 20 min + stretching 15 min"},
        {"day": "Thursday", "focus": "Cardio + Core", "details": "Cycle 30 min + plank variations"},
        {"day": "Friday", "focus": "Strength (Full Body)", "details": "Bodyweight circuit or dumbbells"},
        {"day": "Saturday", "focus": "Long Cardio / Sport", "details": "Hike, swim, or sport 45-60 min"},
        {"day": "Sunday", "focus": "Rest / Gentle Yoga", "details": "Optional 20 min yoga or complete rest"},
    ]

    safety_notes = [
        "Get medical clearance before starting if you have heart conditions, uncontrolled blood pressure, joint injuries, or are new to exercise.",
        "Start at the lower end of duration/intensity and progress by ~10% per week.",
        "Stop if you feel chest pain, dizziness, sharp joint pain, or excessive shortness of breath.",
        "Stay hydrated. Drink water before, during, and after exercise.",
        "Warm up 5-10 min before each session; cool down with stretching.",
        "Strength train on non-consecutive days to allow muscle recovery.",
        "This is general guidance, not a prescribed rehabilitation program.",
    ]

    if "hypertension" in profile.health_conditions:
        safety_notes.insert(0, "With hypertension: avoid heavy lifting, isometric holds, and intense intervals. Focus on moderate steady-state cardio.")

    return ExerciseResponse(
        overview={
            "level": profile.activity_level.title(),
            "goal": profile.fitness_goal.replace("_", " ").title(),
            "weekly_target": f"{weekly_min}-{weekly_max} min/week",
        },
        recommendations=cardio_activities + strength_activities + flexibility_activities,
        weekly_schedule=weekly_schedule,
        safety_notes=safety_notes,
    )