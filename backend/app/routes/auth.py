# auth.py — authentication endpoints
from fastapi import APIRouter, HTTPException, Depends, status
from pydantic import BaseModel, EmailStr, Field
from typing import Optional
from app.services.supabase_client import get_supabase_client, get_supabase_admin_client
from app.config import settings

router = APIRouter(prefix="/api/auth", tags=["auth"])


class RegisterRequest(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=8)
    full_name: str = Field(..., min_length=1, max_length=100)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class AuthResponse(BaseModel):
    user: dict
    access_token: str
    refresh_token: str


class UserProfileResponse(BaseModel):
    id: str
    email: str
    full_name: Optional[str] = None
    age: Optional[int] = None
    gender: Optional[str] = None
    height_cm: Optional[float] = None
    weight_kg: Optional[float] = None
    activity_level: Optional[str] = None
    diet_preference: Optional[str] = None
    fitness_goal: Optional[str] = None
    health_conditions: list = []
    allergies: list = []
    dietary_restrictions: Optional[str] = None


@router.post("/register", response_model=AuthResponse)
async def register(request: RegisterRequest):
    """Register a new user with Supabase Auth."""
    supabase = get_supabase_client()

    try:
        # Sign up with Supabase Auth
        response = supabase.auth.sign_up({
            "email": request.email,
            "password": request.password,
            "options": {
                "data": {"full_name": request.full_name}
            }
        })

        if response.user is None:
            raise HTTPException(status_code=400, detail="Registration failed")

        # Create profile record
        profile_data = {
            "id": response.user.id,
            "full_name": request.full_name,
        }
        supabase.table("profiles").insert(profile_data).execute()

        return AuthResponse(
            user={"id": response.user.id, "email": response.user.email, "full_name": request.full_name},
            access_token=response.session.access_token if response.session else "",
            refresh_token=response.session.refresh_token if response.session else "",
        )
    except Exception as e:
        if "already registered" in str(e).lower() or "duplicate" in str(e).lower():
            raise HTTPException(status_code=400, detail="Email already registered")
        raise HTTPException(status_code=500, detail=f"Registration failed: {str(e)}")


@router.post("/login", response_model=AuthResponse)
async def login(request: LoginRequest):
    """Login user with Supabase Auth."""
    supabase = get_supabase_client()

    try:
        response = supabase.auth.sign_in_with_password({
            "email": request.email,
            "password": request.password,
        })

        if response.user is None or response.session is None:
            raise HTTPException(status_code=401, detail="Invalid credentials")

        # Get profile
        profile = supabase.table("profiles").select("*").eq("id", response.user.id).single().execute()

        return AuthResponse(
            user={
                "id": response.user.id,
                "email": response.user.email,
                "full_name": profile.data.get("full_name") if profile.data else None,
            },
            access_token=response.session.access_token,
            refresh_token=response.session.refresh_token,
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=401, detail=f"Login failed: {str(e)}")


@router.post("/logout")
async def logout():
    """Logout user (client-side token removal)."""
    return {"message": "Logged out successfully"}


@router.get("/user", response_model=UserProfileResponse)
async def get_user(authorization: str = Depends(lambda x: x)):
    """Get current user profile with full details."""
    supabase = get_supabase_client()

    # Extract token from Authorization header
    token = authorization.replace("Bearer ", "") if authorization else ""
    if not token:
        raise HTTPException(status_code=401, detail="Not authenticated")

    try:
        # Verify token and get user
        user_response = supabase.auth.get_user(token)
        if not user_response.user:
            raise HTTPException(status_code=401, detail="Invalid token")

        # Get profile
        profile = supabase.table("profiles").select("*").eq("id", user_response.user.id).single().execute()

        if not profile.data:
            raise HTTPException(status_code=404, detail="Profile not found")

        return UserProfileResponse(**profile.data)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get user: {str(e)}")


class UpdateProfileRequest(BaseModel):
    full_name: Optional[str] = Field(None, min_length=1, max_length=100)
    age: Optional[int] = Field(None, ge=10, le=100)
    gender: Optional[str] = Field(None, pattern="^(male|female|other)$")
    height_cm: Optional[float] = Field(None, gt=0, le=250)
    weight_kg: Optional[float] = Field(None, gt=0, le=300)
    activity_level: Optional[str] = Field(None, pattern="^(sedentary|light|moderate|active|very_active)$")
    diet_preference: Optional[str] = Field(None, pattern="^(vegetarian|non_vegetarian|vegan|eggetarian)$")
    fitness_goal: Optional[str] = Field(None, pattern="^(weight_loss|weight_gain|maintain)$")
    health_conditions: Optional[list] = None
    allergies: Optional[list] = None
    dietary_restrictions: Optional[str] = None


@router.put("/profile", response_model=UserProfileResponse)
async def update_profile(request: UpdateProfileRequest, authorization: str = Depends(lambda x: x)):
    """Update user profile."""
    supabase = get_supabase_client()

    token = authorization.replace("Bearer ", "") if authorization else ""
    if not token:
        raise HTTPException(status_code=401, detail="Not authenticated")

    try:
        user_response = supabase.auth.get_user(token)
        if not user_response.user:
            raise HTTPException(status_code=401, detail="Invalid token")

        # Update profile
        update_data = request.model_dump(exclude_unset=True)
        if update_data:
            result = supabase.table("profiles").update(update_data).eq("id", user_response.user.id).execute()
            if not result.data:
                raise HTTPException(status_code=404, detail="Profile not found")
            return UserProfileResponse(**result.data[0])

        # Return current profile if no updates
        profile = supabase.table("profiles").select("*").eq("id", user_response.user.id).single().execute()
        return UserProfileResponse(**profile.data)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to update profile: {str(e)}")