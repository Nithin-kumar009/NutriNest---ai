// Dashboard.jsx — personalized dashboard with macros, meal plan, exercise, and charts
import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  PieChart, Pie, Cell, ResponsiveContainer
} from 'recharts'
import Card from '../components/Card'
import { useAuth } from '../context/AuthContext'
import './Dashboard.css'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

export default function Dashboard() {
  const { user, profile } = useAuth()
  const [mealPlan, setMealPlan] = useState(null)
  const [exercisePlan, setExercisePlan] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Fetch meal plan and exercise recommendations
  useEffect(() => {
    const fetchData = async () => {
      if (!user || !profile) {
        setLoading(false)
        return
      }

      try {
        // Fetch meal plan
        const mealResponse = await fetch(`${API_URL}/api/recommendations/meal-plan`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            age: profile.age,
            gender: profile.gender,
            height_cm: profile.height_cm,
            weight_kg: profile.weight_kg,
            activity_level: profile.activity_level,
            diet_preference: profile.diet_preference,
            fitness_goal: profile.fitness_goal,
            health_conditions: profile.health_conditions || [],
            allergies: profile.allergies || [],
            dietary_restrictions: profile.dietary_restrictions || '',
          }),
        })
        if (mealResponse.ok) {
          const data = await mealResponse.json()
          setMealPlan(data)
        }

        // Fetch exercise plan
        const exerciseResponse = await fetch(`${API_URL}/api/exercise/recommendations`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            age: profile.age,
            gender: profile.gender,
            activity_level: profile.activity_level,
            fitness_goal: profile.fitness_goal,
            health_conditions: profile.health_conditions || [],
          }),
        })
        if (exerciseResponse.ok) {
          const data = await exerciseResponse.json()
          setExercisePlan(data)
        }
      } catch (e) {
        console.error('Failed to fetch dashboard data:', e)
        setError('Failed to load dashboard data')
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [user, profile])

  if (loading) return <div className="loading">Loading dashboard...</div>

  // Fallback to mock data if API not available
  const mockMacros = mealPlan?.macros || { protein: 140, carbs: 210, fat: 70 }
  const mockCalories = mealPlan?.daily_calories || 2100
  const consumedCalories = 1650 // Would come from tracking in real app

  const caloriePercent = Math.min(100, Math.round((consumedCalories / mockCalories) * 100))

  const weeklyCalories = [
    { day: 'Mon', calories: 1950 },
    { day: 'Tue', calories: 2080 },
    { day: 'Wed', calories: 2120 },
    { day: 'Thu', calories: 1890 },
    { day: 'Fri', calories: 2010 },
    { day: 'Sat', calories: 2200 },
    { day: 'Sun', calories: 1750 },
  ]

  const macroDistribution = [
    { name: 'Protein', value: Math.round((mockMacros.protein * 4 / mockCalories) * 100), color: '#2E7D32' },
    { name: 'Carbs', value: Math.round((mockMacros.carbs * 4 / mockCalories) * 100), color: '#66BB6A' },
    { name: 'Fat', value: Math.round((mockMacros.fat * 9 / mockCalories) * 100), color: '#81C784' },
  ]

  const displayName = user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'User'

  return (
    <div className="dashboard">
      {/* Welcome header */}
      <section className="welcome" aria-labelledby="welcome-title">
        <div>
          <h1 id="welcome-title" className="welcome-title">
            Good morning, <span>{displayName}</span>! 👋
          </h1>
          <p className="welcome-subtitle">
            You've consumed <strong>{consumedCalories} / {mockCalories} kcal</strong> today.
            {caloriePercent}% of your daily target.
          </p>
        </div>
        <div className="welcome-actions">
          <Link to="/diet" className="btn btn--primary">View Full Plan</Link>
          <Link to="/tracking" className="btn btn--outline">Log Meal</Link>
        </div>
      </section>

      {/* Macro cards */}
      <section className="macro-grid" aria-labelledby="macros-title">
        <h2 id="macros-title" className="sr-only">Daily Macros</h2>
        <MacroCard
          label="Calories"
          value={consumedCalories}
          target={mockCalories}
          unit="kcal"
          color="#2E7D32"
          icon="🔥"
        />
        <MacroCard
          label="Protein"
          value={Math.round((consumedCalories / mockCalories) * mockMacros.protein)}
          target={mockMacros.protein}
          unit="g"
          color="#1565C0"
          icon="🥩"
        />
        <MacroCard
          label="Carbs"
          value={Math.round((consumedCalories / mockCalories) * mockMacros.carbs)}
          target={mockMacros.carbs}
          unit="g"
          color="#F57C00"
          icon="🍞"
        />
        <MacroCard
          label="Fat"
          value={Math.round((consumedCalories / mockCalories) * mockMacros.fat)}
          target={mockMacros.fat}
          unit="g"
          color="#C62828"
          icon="🥑"
        />
      </section>

      {/* Main content grid */}
      <div className="dashboard-grid">
        {/* Today's Meal Plan */}
        <section className="meal-plan-section" aria-labelledby="meal-plan-title">
          <div className="section-header">
            <h2 id="meal-plan-title" className="section-title">Today's Meal Plan</h2>
            <Link to="/diet" className="section-link">View all</Link>
          </div>
          <div className="meal-cards">
            {mealPlan?.meals?.map((meal, i) => (
              <article key={i} className="meal-card">
                <div className="meal-header">
                  <span className="meal-badge">{meal.meal_type}</span>
                  <span className="meal-calories">{meal.total_calories} kcal</span>
                </div>
                <div className="meal-items">
                  {meal.items?.map((item, j) => (
                    <div key={j} className="meal-item">
                      <span className="meal-food">{item.food}</span>
                      <span className="meal-portion">{item.portion}</span>
                    </div>
                  ))}
                </div>
                <div className="meal-macros">
                  <span>🥩 {meal.total_protein}g P</span>
                  <span>🍞 {meal.total_carbs}g C</span>
                  <span>🥑 {meal.total_fat}g F</span>
                </div>
                <button className="btn btn--sm btn--outline meal-complete">
                  Mark Complete
                </button>
              </article>
            )) || [
              { meal: 'Breakfast', food: 'Greek yogurt with berries & oats', calories: 380, protein: 28, carbs: 42, fat: 10 },
              { meal: 'Morning Snack', food: 'Apple with almond butter', calories: 180, protein: 4, carbs: 22, fat: 10 },
              { meal: 'Lunch', food: 'Quinoa Buddha bowl with chickpeas', calories: 520, protein: 22, carbs: 68, fat: 16 },
              { meal: 'Evening Snack', food: 'Protein smoothie', calories: 220, protein: 20, carbs: 18, fat: 6 },
              { meal: 'Dinner', food: 'Lentil stir-fry with brown rice', calories: 350, protein: 21, carbs: 45, fat: 10 },
            ].map((meal, i) => (
              <article key={i} className="meal-card">
                <div className="meal-header">
                  <span className="meal-badge">{meal.meal}</span>
                  <span className="meal-calories">{meal.calories} kcal</span>
                </div>
                <h3 className="meal-food">{meal.food}</h3>
                <div className="meal-macros">
                  <span>🥩 {meal.protein}g P</span>
                  <span>🍞 {meal.carbs}g C</span>
                  <span>🥑 {meal.fat}g F</span>
                </div>
                <button className="btn btn--sm btn--outline meal-complete">
                  Mark Complete
                </button>
              </article>
            ))}
          </div>
        </section>

        {/* Right column: Exercise + Charts */}
        <div className="right-column">
          {/* Exercise Recommendation */}
          <Card title="Exercise Recommendation" icon="🏃">
            <div className="exercise-card">
              {exercisePlan?.recommendations?.length > 0 ? (
                <>
                  <h3 className="exercise-activity">
                    {exercisePlan.recommendations[0].category}: {exercisePlan.recommendations[0].name}
                  </h3>
                  <div className="exercise-meta">
                    <span>⏱️ {exercisePlan.recommendations[0].duration}</span>
                    <span>📅 {exercisePlan.recommendations[0].frequency}</span>
                  </div>
                  <p className="exercise-explanation">{exercisePlan.recommendations[0].notes}</p>
                </>
              ) : (
                <>
                  <h3 className="exercise-activity">Brisk walking + bodyweight strength</h3>
                  <div className="exercise-meta">
                    <span>⏱️ 45 minutes</span>
                    <span>📅 5 days/week</span>
                  </div>
                  <p className="exercise-explanation">
                    Matches your moderate activity level and weight loss goal. Walking burns calories; strength training preserves muscle.
                  </p>
                </>
              )}
              <Link to="/exercise" className="btn btn--outline btn--sm">View Details</Link>
            </div>
          </Card>

          {/* Weekly Calories Chart */}
          <Card title="Weekly Calorie Intake" icon="📈">
            <div className="chart-container" style={{ height: 280 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weeklyCalories} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#E8F5E9" />
                  <XAxis type="number" tick={{ fill: "#555555", fontSize: 11 }} />
                  <YAxis dataKey="day" type="category" tick={{ fill: "#1B1B1B", fontSize: 12 }} width={50} />
                  <Tooltip
                    formatter={(v) => [v, 'kcal']}
                    labelFormatter={(d) => d}
                    contentStyle={{
                      background: "#FFFFFF",
                      border: '1px solid #E8F5E9',
                      borderRadius: "10px",
                      boxShadow: "0 4px 12px rgba(0,0,0,0.06)",
                    }}
                  />
                  <Legend />
                  <Bar
                    dataKey="calories"
                    fill="#2E7D32"
                    radius={[0, 4, 4, 0]}
                    maxBarSize={40}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          {/* Macro Distribution Pie */}
          <Card title="Macro Distribution" icon="🥧">
            <div className="chart-container" style={{ height: 280 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={macroDistribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={2}
                    dataKey="value"
                    nameKey="name"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    labelLine={false}
                  >
                    {macroDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(v) => [v + '%', '']}
                    contentStyle={{
                      background: "#FFFFFF",
                      border: '1px solid #E8F5E9',
                      borderRadius: "10px",
                      boxShadow: "0 4px 12px rgba(0,0,0,0.06)",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}

// Helper component for macro cards
function MacroCard({ label, value, target, unit, color, icon }) {
  const percent = Math.min(100, Math.round((value / target) * 100))
  return (
    <article className="macro-card" style={{ '--macro-color': color }}>
      <div className="macro-icon" style={{ background: `${color}15` }}>{icon}</div>
      <div className="macro-info">
        <p className="macro-label">{label}</p>
        <div className="macro-value-row">
          <span className="macro-value">{value}</span>
          <span className="macro-unit">{unit}</span>
        </div>
      </div>
      <div className="macro-progress">
        <div className="macro-bar">
          <div
            className="macro-fill"
            style={{ width: `${percent}%`, background: color }}
          />
        </div>
        <span className="macro-percent">{percent}%</span>
      </div>
      <p className="macro-target">of {target} {unit}</p>
    </article>
  )
}