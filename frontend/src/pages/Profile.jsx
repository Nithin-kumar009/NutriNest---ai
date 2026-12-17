// Profile.jsx — user profile form with all fields from the spec
import { useState, useEffect } from 'react'
import { Input, Select, Textarea, CheckboxGroup } from '../components/FormFields'
import Card from '../components/Card'
import { useAuth } from '../context/AuthContext'
import { profileService } from '../services/supabase'
import { useNavigate } from 'react-router-dom'
import './Profile.css'

const activityLevels = [
  { value: 'sedentary', label: 'Sedentary (little or no exercise)' },
  { value: 'light', label: 'Lightly active (light exercise 1-3 days/week)' },
  { value: 'moderate', label: 'Moderately active (moderate exercise 3-5 days/week)' },
  { value: 'active', label: 'Very active (hard exercise 6-7 days/week)' },
  { value: 'very_active', label: 'Extra active (very hard exercise, physical job)' },
]

const dietPreferences = [
  { value: 'vegetarian', label: 'Vegetarian' },
  { value: 'non_vegetarian', label: 'Non-Vegetarian' },
  { value: 'vegan', label: 'Vegan' },
  { value: 'eggetarian', label: 'Eggetarian' },
]

const fitnessGoals = [
  { value: 'weight_loss', label: 'Weight Loss' },
  { value: 'weight_gain', label: 'Weight Gain' },
  { value: 'maintain', label: 'Maintain Weight' },
]

const commonConditions = [
  { value: 'diabetes_type2', label: 'Type 2 Diabetes' },
  { value: 'hypertension', label: 'Hypertension (High Blood Pressure)' },
  { value: 'high_cholesterol', label: 'High Cholesterol' },
  { value: 'thyroid_hypo', label: 'Hypothyroidism' },
  { value: 'thyroid_hyper', label: 'Hyperthyroidism' },
  { value: 'pcos', label: 'PCOS' },
  { value: 'ibs', label: 'IBS' },
  { value: 'gerd', label: 'GERD / Acid Reflux' },
  { value: 'kidney_disease', label: 'Kidney Disease' },
  { value: 'heart_disease', label: 'Heart Disease' },
  { value: 'anemia', label: 'Anemia' },
  { value: 'osteoporosis', label: 'Osteoporosis' },
]

const commonAllergies = [
  { value: 'peanuts', label: 'Peanuts' },
  { value: 'tree_nuts', label: 'Tree Nuts' },
  { value: 'shellfish', label: 'Shellfish' },
  { value: 'fish', label: 'Fish' },
  { value: 'dairy', label: 'Dairy / Lactose' },
  { value: 'eggs', label: 'Eggs' },
  { value: 'soy', label: 'Soy' },
  { value: 'wheat', label: 'Wheat / Gluten' },
  { value: 'sesame', label: 'Sesame' },
  { value: 'sulfites', label: 'Sulfites' },
]

export default function Profile() {
  const { user, profile: authProfile, updateProfile, loading: authLoading } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({
    fullName: '',
    age: '',
    gender: '',
    height: '',
    weight: '',
    activityLevel: '',
    dietPreference: '',
    fitnessGoal: '',
    healthConditions: [],
    otherConditions: '',
    allergies: [],
    otherAllergies: '',
    dietaryRestrictions: '',
  })
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [loading, setLoading] = useState(true)

  // Load profile from Supabase
  useEffect(() => {
    const loadProfile = async () => {
      if (!user) {
        setLoading(false)
        return
      }
      try {
        const profile = await profileService.get(user.id)
        if (profile) {
          setForm({
            fullName: profile.full_name || '',
            age: profile.age || '',
            gender: profile.gender || '',
            height: profile.height_cm || '',
            weight: profile.weight_kg || '',
            activityLevel: profile.activity_level || '',
            dietPreference: profile.diet_preference || '',
            fitnessGoal: profile.fitness_goal || '',
            healthConditions: profile.health_conditions || [],
            otherConditions: '',
            allergies: profile.allergies || [],
            otherAllergies: '',
            dietaryRestrictions: profile.dietary_restrictions || '',
          })
        } else if (authProfile) {
          // Fallback to auth profile
          setForm((prev) => ({
            ...prev,
            fullName: authProfile.full_name || authProfile.user_metadata?.full_name || '',
          }))
        }
      } catch (e) {
        console.error('Failed to load profile:', e)
      } finally {
        setLoading(false)
      }
    }
    loadProfile()
  }, [user, authProfile])

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }))
    setSaved(false)
  }

  const validate = () => {
    const newErrors = {}
    if (!form.fullName.trim()) newErrors.fullName = 'Full name is required'
    if (!form.age) newErrors.age = 'Age is required'
    else if (form.age < 10 || form.age > 100) newErrors.age = 'Age must be between 10 and 100'
    if (!form.gender) newErrors.gender = 'Please select gender'
    if (!form.height) newErrors.height = 'Height is required'
    else if (form.height < 50 || form.height > 250) newErrors.height = 'Height must be 50-250 cm'
    if (!form.weight) newErrors.weight = 'Weight is required'
    else if (form.weight < 20 || form.weight > 300) newErrors.weight = 'Weight must be 20-300 kg'
    if (!form.activityLevel) newErrors.activityLevel = 'Please select activity level'
    if (!form.dietPreference) newErrors.dietPreference = 'Please select dietary preference'
    if (!form.fitnessGoal) newErrors.fitnessGoal = 'Please select fitness goal'
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSave = async (e) => {
    e.preventDefault()
    if (!validate()) return
    if (!user) return

    setSaving(true)
    try {
      const updates = {
        id: user.id,
        full_name: form.fullName,
        age: form.age ? parseInt(form.age) : null,
        gender: form.gender || null,
        height_cm: form.height ? parseFloat(form.height) : null,
        weight_kg: form.weight ? parseFloat(form.weight) : null,
        activity_level: form.activityLevel || null,
        diet_preference: form.dietPreference || null,
        fitness_goal: form.fitnessGoal || null,
        health_conditions: form.healthConditions || [],
        allergies: form.allergies || [],
        dietary_restrictions: form.dietaryRestrictions || null,
      }
      await updateProfile(updates)
      setSaved(true)
      // Redirect to dashboard after successful save
      setTimeout(() => navigate('/dashboard'), 1500)
    } catch (err) {
      alert('Failed to save. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  if (authLoading || loading) {
    return <div className="loading">Loading profile...</div>
  }

  return (
    <div className="profile-page">
      <header className="page-header">
        <h1 className="page-title">Your Profile</h1>
        <p className="page-subtitle">Complete your profile to get personalized nutrition recommendations</p>
      </header>

      {saved && (
        <div className="alert alert--success" role="alert">
          Profile saved successfully!
        </div>
      )}

      <form onSubmit={handleSave} className="profile-form" noValidate>
        {/* Basic Info */}
        <Card title="Basic Information" icon="👤">
          <div className="form-grid">
            <Input
              id="fullName"
              label="Full Name"
              value={form.fullName}
              onChange={(e) => handleChange('fullName', e.target.value)}
              onBlur={() => validate()}
              error={errors.fullName}
              required
              autoComplete="name"
            />
            <div className="form-row two-col">
              <Input
                id="age"
                label="Age"
                type="number"
                value={form.age}
                onChange={(e) => handleChange('age', e.target.value)}
                onBlur={() => validate()}
                error={errors.age}
                required
                placeholder="25"
                min="10"
                max="100"
              />
              <Select
                id="gender"
                label="Gender"
                value={form.gender}
                onChange={(e) => handleChange('gender', e.target.value)}
                onBlur={() => validate()}
                error={errors.gender}
                required
                placeholder="Select gender"
                options={[
                  { value: 'male', label: 'Male' },
                  { value: 'female', label: 'Female' },
                  { value: 'other', label: 'Other' },
                ]}
              />
            </div>
            <div className="form-row two-col">
              <Input
                id="height"
                label="Height (cm)"
                type="number"
                value={form.height}
                onChange={(e) => handleChange('height', e.target.value)}
                onBlur={() => validate()}
                error={errors.height}
                required
                placeholder="170"
                min="50"
                max="250"
              />
              <Input
                id="weight"
                label="Weight (kg)"
                type="number"
                value={form.weight}
                onChange={(e) => handleChange('weight', e.target.value)}
                onBlur={() => validate()}
                error={errors.weight}
                required
                placeholder="70"
                min="20"
                max="300"
                step="0.1"
              />
            </div>
          </div>
        </Card>

        {/* Lifestyle & Goals */}
        <Card title="Lifestyle & Goals" icon="🎯">
          <div className="form-grid">
            <Select
              id="activityLevel"
              label="Activity Level"
              value={form.activityLevel}
              onChange={(e) => handleChange('activityLevel', e.target.value)}
              onBlur={() => validate()}
              error={errors.activityLevel}
              required
              placeholder="Select activity level"
              options={activityLevels}
              helperText="Choose the option that best describes your typical week"
            />
            <Select
              id="dietPreference"
              label="Dietary Preference"
              value={form.dietPreference}
              onChange={(e) => handleChange('dietPreference', e.target.value)}
              onBlur={() => validate()}
              error={errors.dietPreference}
              required
              placeholder="Select preference"
              options={dietPreferences}
            />
            <Select
              id="fitnessGoal"
              label="Fitness Goal"
              value={form.fitnessGoal}
              onChange={(e) => handleChange('fitnessGoal', e.target.value)}
              onBlur={() => validate()}
              error={errors.fitnessGoal}
              required
              placeholder="Select goal"
              options={fitnessGoals}
            />
          </div>
        </Card>

        {/* Health Conditions */}
        <Card title="Health Conditions" icon="🏥">
          <p className="card-description">
            Select any diagnosed conditions. This helps us avoid unsuitable foods.
            <br /><strong>Note:</strong> We do not provide medical nutrition therapy.
            Consult a registered dietitian for condition-specific meal plans.
          </p>
          <CheckboxGroup
            label="Diagnosed Conditions"
            options={commonConditions}
            value={form.healthConditions}
            onChange={(v) => handleChange('healthConditions', v)}
            helperText="Hold Ctrl/Cmd to select multiple"
          />
          <Textarea
            id="otherConditions"
            label="Other Conditions"
            value={form.otherConditions}
            onChange={(e) => handleChange('otherConditions', e.target.value)}
            placeholder="Any other diagnosed conditions not listed above"
            rows={3}
            helperText="Optional — describe any other medical conditions"
          />
        </Card>

        {/* Allergies & Intolerances */}
        <Card title="Allergies & Intolerances" icon="🚫">
          <p className="card-description">
            Select all that apply. We will <strong>never</strong> recommend foods containing your allergens.
          </p>
          <CheckboxGroup
            label="Known Allergies / Intolerances"
            options={commonAllergies}
            value={form.allergies}
            onChange={(v) => handleChange('allergies', v)}
            helperText="Hold Ctrl/Cmd to select multiple"
          />
          <Textarea
            id="otherAllergies"
            label="Other Allergies / Intolerances"
            value={form.otherAllergies}
            onChange={(e) => handleChange('otherAllergies', e.target.value)}
            placeholder="Any other food allergies or intolerances"
            rows={3}
            helperText="Optional"
          />
        </Card>

        {/* Other Dietary Restrictions */}
        <Card title="Other Dietary Restrictions" icon="📋">
          <Textarea
            id="dietaryRestrictions"
            label="Medical / Religious / Personal Restrictions"
            value={form.dietaryRestrictions}
            onChange={(e) => handleChange('dietaryRestrictions', e.target.value)}
            placeholder="e.g., Halal, Kosher, low-sodium per doctor's orders, no pork, etc."
            rows={4}
            helperText="Any other dietary rules we should follow"
          />
        </Card>

        {/* Save Button */}
        <div className="form-actions">
          <button type="submit" className="btn btn--primary btn--large" disabled={saving}>
            {saving ? 'Saving...' : 'Save Profile'}
          </button>
        </div>
      </form>
    </div>
  )
}