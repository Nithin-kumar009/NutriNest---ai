-- database/schema.sql — Supabase database schema for NUTRINEST AI
-- Run this in Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Profiles table (extends Supabase auth.users)
CREATE TABLE profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT,
    age INTEGER CHECK (age >= 10 AND age <= 100),
    gender TEXT CHECK (gender IN ('male', 'female', 'other')),
    height_cm NUMERIC CHECK (height_cm > 0 AND height_cm <= 250),
    weight_kg NUMERIC CHECK (weight_kg > 0 AND weight_kg <= 300),
    activity_level TEXT CHECK (activity_level IN ('sedentary', 'light', 'moderate', 'active', 'very_active')),
    diet_preference TEXT CHECK (diet_preference IN ('vegetarian', 'non_vegetarian', 'vegan', 'eggetarian')),
    fitness_goal TEXT CHECK (fitness_goal IN ('weight_loss', 'weight_gain', 'maintain')),
    health_conditions TEXT[] DEFAULT '{}',
    allergies TEXT[] DEFAULT '{}',
    dietary_restrictions TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Meal plans table
CREATE TABLE meal_plans (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    daily_calories INTEGER NOT NULL,
    macros JSONB NOT NULL, -- {protein, carbs, fat}
    meals JSONB NOT NULL, -- Array of meal objects
    foods_to_prefer TEXT[] DEFAULT '{}',
    foods_to_limit TEXT[] DEFAULT '{}',
    guidance TEXT[] DEFAULT '{}',
    generated_at TIMESTAMPTZ DEFAULT NOW(),
    is_active BOOLEAN DEFAULT TRUE
);

-- Meal tracking table
CREATE TABLE meal_tracking (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    meal_type TEXT NOT NULL CHECK (meal_type IN ('breakfast', 'morning_snack', 'lunch', 'evening_snack', 'dinner')),
    food_name TEXT NOT NULL,
    portion TEXT,
    calories NUMERIC,
    protein NUMERIC,
    carbs NUMERIC,
    fat NUMERIC,
    logged_at TIMESTAMPTZ DEFAULT NOW(),
    date DATE NOT NULL DEFAULT CURRENT_DATE
);

-- Row Level Security policies
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE meal_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE meal_tracking ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view own profile" ON profiles
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" ON profiles
    FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON profiles
    FOR UPDATE USING (auth.uid() = id);

-- Meal plans policies
CREATE POLICY "Users can view own meal plans" ON meal_plans
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own meal plans" ON meal_plans
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own meal plans" ON meal_plans
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own meal plans" ON meal_plans
    FOR DELETE USING (auth.uid() = user_id);

-- Meal tracking policies
CREATE POLICY "Users can view own meal tracking" ON meal_tracking
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own meal tracking" ON meal_tracking
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own meal tracking" ON meal_tracking
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own meal tracking" ON meal_tracking
    FOR DELETE USING (auth.uid() = user_id);

-- Indexes for performance
CREATE INDEX idx_meal_plans_user_id ON meal_plans(user_id);
CREATE INDEX idx_meal_plans_generated_at ON meal_plans(generated_at DESC);
CREATE INDEX idx_meal_tracking_user_id ON meal_tracking(user_id);
CREATE INDEX idx_meal_tracking_date ON meal_tracking(user_id, date DESC);
CREATE INDEX idx_meal_tracking_meal_type ON meal_tracking(user_id, meal_type);

-- Trigger to auto-update updated_at on profiles
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_profiles_updated_at
    BEFORE UPDATE ON profiles
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();