// Register.jsx — user registration page
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Input, Select } from '../components/FormFields'
import { useAuth } from '../context/AuthContext'
import './AuthPages.css'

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

export default function Register() {
  const navigate = useNavigate()
  const { register } = useAuth()
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    age: '',
    gender: '',
    height: '',
    weight: '',
    activityLevel: '',
    dietPreference: '',
    fitnessGoal: '',
  })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const [generalError, setGeneralError] = useState('')

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }))
  }

  const validate = () => {
    const newErrors = {}
    if (!form.fullName.trim()) newErrors.fullName = 'Full name is required'
    if (!form.email.trim()) newErrors.email = 'Email is required'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) newErrors.email = 'Invalid email format'
    if (!form.password) newErrors.password = 'Password is required'
    else if (form.password.length < 8) newErrors.password = 'Password must be at least 8 characters'
    if (form.password !== form.confirmPassword) newErrors.confirmPassword = 'Passwords do not match'
    if (!form.age) newErrors.age = 'Age is required'
    else if (form.age < 10 || form.age > 100) newErrors.age = 'Age must be between 10 and 100'
    if (!form.gender) newErrors.gender = 'Please select gender'
    if (!form.height) newErrors.height = 'Height is required'
    if (!form.weight) newErrors.weight = 'Weight is required'
    if (!form.activityLevel) newErrors.activityLevel = 'Please select activity level'
    if (!form.dietPreference) newErrors.dietPreference = 'Please select dietary preference'
    if (!form.fitnessGoal) newErrors.fitnessGoal = 'Please select fitness goal'

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setGeneralError('')
    if (!validate()) return

    setLoading(true)
    try {
      // Register with Supabase auth
      await register(form.email, form.password, form.fullName)

      // Update profile with additional details
      // This will be handled by the backend trigger or we can call the update profile endpoint
      navigate('/dashboard')
    } catch (err) {
      setGeneralError(err.message || 'Registration failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <Link to="/" className="auth-logo">NUTRINEST <span>AI</span></Link>
          <h1 className="auth-title">Create Your Account</h1>
          <p className="auth-subtitle">Get your personalized nutrition plan in minutes</p>
        </div>

        {generalError && (
          <div className="alert alert--error" role="alert">{generalError}</div>
        )}

        <form onSubmit={handleSubmit} className="auth-form" noValidate>
          <div className="form-row">
            <Input
              id="fullName"
              label="Full Name"
              value={form.fullName}
              onChange={(e) => handleChange('fullName', e.target.value)}
              onBlur={() => validate()}
              error={errors.fullName}
              required
              autoComplete="name"
              autoFocus
            />
          </div>

          <div className="form-row">
            <Input
              id="email"
              label="Email"
              type="email"
              value={form.email}
              onChange={(e) => handleChange('email', e.target.value)}
              onBlur={() => validate()}
              error={errors.email}
              required
              autoComplete="email"
            />
          </div>

          <div className="form-row">
            <Input
              id="password"
              label="Password"
              type="password"
              value={form.password}
              onChange={(e) => handleChange('password', e.target.value)}
              onBlur={() => validate()}
              error={errors.password}
              required
              autoComplete="new-password"
              helperText="At least 8 characters"
            />
          </div>

          <div className="form-row">
            <Input
              id="confirmPassword"
              label="Confirm Password"
              type="password"
              value={form.confirmPassword}
              onChange={(e) => handleChange('confirmPassword', e.target.value)}
              onBlur={() => validate()}
              error={errors.confirmPassword}
              required
              autoComplete="new-password"
            />
          </div>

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

          <div className="form-row">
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
            />
          </div>

          <div className="form-row two-col">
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

          <button type="submit" className="btn btn--primary btn--full" disabled={loading}>
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <p className="auth-footer">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  )
}