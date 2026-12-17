// Diet.jsx — personalized diet plan page
import { useState, useEffect } from 'react'
import Card from '../components/Card'
import { useAuth } from '../context/AuthContext'
import './Diet.css'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

export default function Diet() {
  const { user, profile } = useAuth()
  const [mealPlan, setMealPlan] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [activeMeal, setActiveMeal] = useState('breakfast')

  // Fetch meal plan from backend
  useEffect(() => {
    const fetchMealPlan = async () => {
      if (!user || !profile) {
        setLoading(false)
        return
      }

      try {
        const response = await fetch(`${API_URL}/api/recommendations/meal-plan`, {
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

        if (response.ok) {
          const data = await response.json()
          setMealPlan(data)
        } else {
          setError('Failed to load meal plan')
        }
      } catch (e) {
        console.error('Failed to fetch meal plan:', e)
        setError('Failed to load meal plan')
      } finally {
        setLoading(false)
      }
    }

    fetchMealPlan()
  }, [user, profile])

  // Fallback mock data if API unavailable
  const mockMealPlan = {
    dailyCalories: 2100,
    macros: { protein: 140, carbs: 210, fat: 70 },
    meals: [
      {
        id: 'breakfast',
        name: 'Breakfast',
        time: '7:00 - 9:00 AM',
        icon: '🥣',
        items: [
          { food: 'Greek Yogurt (2% fat)', portion: '200g', calories: 120, protein: 20, carbs: 8, fat: 2 },
          { food: 'Rolled Oats', portion: '50g', calories: 190, protein: 7, carbs: 32, fat: 3 },
          { food: 'Mixed Berries', portion: '100g', calories: 45, protein: 1, carbs: 11, fat: 0 },
          { food: 'Chia Seeds', portion: '15g', calories: 75, protein: 3, carbs: 6, fat: 5 },
        ],
      },
      {
        id: 'morning_snack',
        name: 'Morning Snack',
        time: '10:30 - 11:00 AM',
        icon: '🍎',
        items: [
          { food: 'Apple (medium)', portion: '180g', calories: 95, protein: 0, carbs: 25, fat: 0 },
          { food: 'Almond Butter', portion: '15g', calories: 90, protein: 2, carbs: 3, fat: 8 },
        ],
      },
      {
        id: 'lunch',
        name: 'Lunch',
        time: '12:30 - 1:30 PM',
        icon: '🥗',
        items: [
          { food: 'Quinoa (cooked)', portion: '150g', calories: 180, protein: 6, carbs: 32, fat: 3 },
          { food: 'Chickpeas (cooked)', portion: '100g', calories: 164, protein: 9, carbs: 27, fat: 3 },
          { food: 'Spinach', portion: '50g', calories: 12, protein: 1, carbs: 2, fat: 0 },
          { food: 'Cherry Tomatoes', portion: '80g', calories: 14, protein: 1, carbs: 3, fat: 0 },
          { food: 'Cucumber', portion: '50g', calories: 8, protein: 0, carbs: 2, fat: 0 },
          { food: 'Olive Oil', portion: '10ml', calories: 90, protein: 0, carbs: 0, fat: 10 },
          { food: 'Lemon Juice', portion: '15ml', calories: 3, protein: 0, carbs: 1, fat: 0 },
        ],
      },
      {
        id: 'evening_snack',
        name: 'Evening Snack',
        time: '4:00 - 5:00 PM',
        icon: '🥤',
        items: [
          { food: 'Whey Protein Isolate', portion: '30g', calories: 120, protein: 27, carbs: 1, fat: 1 },
          { food: 'Unsweetened Almond Milk', portion: '250ml', calories: 30, protein: 1, carbs: 1, fat: 2 },
          { food: 'Banana', portion: '80g', calories: 70, protein: 1, carbs: 18, fat: 0 },
        ],
      },
      {
        id: 'dinner',
        name: 'Dinner',
        time: '7:00 - 8:00 PM',
        icon: '🍲',
        items: [
          { food: 'Lentils (cooked)', portion: '150g', calories: 170, protein: 13, carbs: 30, fat: 1 },
          { food: 'Brown Rice (cooked)', portion: '120g', calories: 135, protein: 3, carbs: 28, fat: 1 },
          { food: 'Broccoli (steamed)', portion: '100g', calories: 35, protein: 3, carbs: 7, fat: 0 },
          { food: 'Carrots (steamed)', portion: '80g', calories: 30, protein: 1, carbs: 7, fat: 0 },
          { food: 'Ghee', portion: '5g', calories: 45, protein: 0, carbs: 0, fat: 5 },
        ],
      },
    ],
    prefer: [
      'Whole grains (oats, quinoa, brown rice, whole wheat)',
      'Legumes (lentils, chickpeas, beans, peas)',
      'Leafy greens & colorful vegetables',
      'Lean proteins (Greek yogurt, tofu, tempeh, legumes)',
      'Healthy fats (nuts, seeds, olive oil, avocado)',
      'Low-glycemic fruits (berries, apples, citrus)',
      'Fermented foods (yogurt, kefir, kimchi)',
    ],
    limit: [
      'Refined grains (white bread, white rice, pastries)',
      'Added sugars (soda, candy, sweetened yogurt)',
      'Processed meats (sausages, bacon, deli meats)',
      'Fried foods & trans fats',
      'Excess sodium (packaged snacks, canned soups)',
      'Alcohol (empty calories, impairs recovery)',
    ],
    guidance: [
      'Eat protein at every meal to support muscle retention during weight loss.',
      'Spread carbs around workouts for energy and recovery.',
      'Aim for 25-30g fiber daily from whole foods.',
      'Hydrate with 2.5-3L water daily; more on training days.',
      'Limit added sugars to <25g/day (WHO guideline).',
      'Cook at home when possible to control ingredients.',
      'Listen to hunger/fullness cues — stop at 80% full.',
    ],
  }

  const data = mealPlan || mockMealPlan
  const meal = data.meals?.find((m) => m.id === activeMeal) || mockMealPlan.meals.find((m) => m.id === activeMeal)
  const totals = meal?.items?.reduce(
    (acc, item) => ({
      calories: acc.calories + (item.calories || 0),
      protein: acc.protein + (item.protein || 0),
      carbs: acc.carbs + (item.carbs || 0),
      fat: acc.fat + (item.fat || 0),
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  ) || { calories: 0, protein: 0, carbs: 0, fat: 0 }

  if (loading) return <div className="loading">Loading meal plan...</div>

  return (
    <div className="diet-page">
      <header className="page-header">
        <h1 className="page-title">Your Daily Meal Plan</h1>
        <p className="page-subtitle">
          Target: {data.daily_calories || data.dailyCalories} kcal •
          {data.macros?.protein || data.macros?.protein}g Protein •
          {data.macros?.carbs || data.macros?.carbs}g Carbs •
          {data.macros?.fat || data.macros?.fat}g Fat
        </p>
      </header>

      {/* Daily Summary Cards */}
      <section className="daily-summary" aria-labelledby="summary-title">
        <h2 id="summary-title" className="sr-only">Daily Nutrition Summary</h2>
        <SummaryCard label="Calories" value={totals.calories} target={data.daily_calories || data.dailyCalories} unit="kcal" color="#2E7D32" />
        <SummaryCard label="Protein" value={totals.protein} target={data.macros?.protein || data.macros?.protein} unit="g" color="#1565C0" />
        <SummaryCard label="Carbs" value={totals.carbs} target={data.macros?.carbs || data.macros?.carbs} unit="g" color="#F57C00" />
        <SummaryCard label="Fat" value={totals.fat} target={data.macros?.fat || data.macros?.fat} unit="g" color="#C62828" />
      </section>

      {/* Meal Tabs + Detail */}
      <section className="meal-section" aria-labelledby="meal-title">
        <h2 id="meal-title" className="sr-only">Meals</h2>
        <div className="meal-tabs" role="tablist">
          {data.meals?.map((m) => (
            <button
              key={m.id}
              role="tab"
              aria-selected={activeMeal === m.id}
              aria-controls={`panel-${m.id}`}
              id={`tab-${m.id}`}
              className={`meal-tab ${activeMeal === m.id ? 'active' : ''}`}
              onClick={() => setActiveMeal(m.id)}
            >
              <span className="meal-tab-icon">{m.icon}</span>
              <span className="meal-tab-name">{m.name}</span>
              <span className="meal-tab-time">{m.time}</span>
            </button>
          )) || mockMealPlan.meals.map((m) => (
            <button
              key={m.id}
              role="tab"
              aria-selected={activeMeal === m.id}
              aria-controls={`panel-${m.id}`}
              id={`tab-${m.id}`}
              className={`meal-tab ${activeMeal === m.id ? 'active' : ''}`}
              onClick={() => setActiveMeal(m.id)}
            >
              <span className="meal-tab-icon">{m.icon}</span>
              <span className="meal-tab-name">{m.name}</span>
              <span className="meal-tab-time">{m.time}</span>
            </button>
          ))}
        </div>

        <div role="tabpanel" id={`panel-${activeMeal}`} aria-labelledby={`tab-${activeMeal}`} className="meal-panel">
          <MealDetail meal={meal} totals={totals} />
        </div>
      </section>

      {/* Foods to Prefer */}
      <Card title="Foods to Prefer" icon="✅">
        <ul className="guidance-list prefer">
          {(data.foods_to_prefer || data.prefer || []).map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </ul>
      </Card>

      {/* Foods to Limit */}
      <Card title="Foods to Limit or Avoid" icon="⚠️">
        <ul className="guidance-list limit">
          {(data.foods_to_limit || data.limit || []).map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </ul>
      </Card>

      {/* General Nutrition Guidance */}
      <Card title="General Nutrition Guidance" icon="💡">
        <ol className="guidance-list guidance">
          {(data.guidance || []).map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </ol>
        <p className="disclaimer">
          <strong>Note:</strong> Nutrient values are from USDA FoodData Central where available.
          Some values are estimated. This plan is for general wellness, not medical nutrition therapy.
          Consult a registered dietitian for personalized clinical guidance.
        </p>
      </Card>
    </div>
  )
}

function SummaryCard({ label, value, target, unit, color }) {
  const percent = Math.min(100, Math.round((value / target) * 100))
  return (
    <article className="summary-card" style={{ '--accent-color': color }}>
      <p className="summary-label">{label}</p>
      <div className="summary-value-row">
        <span className="summary-value">{value}</span>
        <span className="summary-unit">{unit}</span>
      </div>
      <div className="summary-progress">
        <div className="summary-bar">
          <div className="summary-fill" style={{ width: `${percent}%`, background: color }} />
        </div>
        <span className="summary-percent">{percent}%</span>
      </div>
      <p className="summary-target">Target: {target} {unit}</p>
    </article>
  )
}

function MealDetail({ meal, totals }) {
  if (!meal) return null

  return (
    <div className="meal-detail">
      <div className="meal-detail-header">
        <h3 className="meal-detail-title">{meal.icon} {meal.name}</h3>
        <span className="meal-detail-time">{meal.time}</span>
      </div>

      <table className="meal-table" role="table">
        <thead>
          <tr>
            <th scope="col">Food</th>
            <th scope="col">Portion</th>
            <th scope="col">Calories</th>
            <th scope="col">Protein (g)</th>
            <th scope="col">Carbs (g)</th>
            <th scope="col">Fat (g)</th>
          </tr>
        </thead>
        <tbody>
          {meal.items?.map((item, i) => (
            <tr key={i}>
              <td><strong>{item.food}</strong></td>
              <td>{item.portion}</td>
              <td>{item.calories}</td>
              <td>{item.protein}</td>
              <td>{item.carbs}</td>
              <td>{item.fat}</td>
            </tr>
          ))}
          <tr className="meal-total">
            <td><strong>Total</strong></td>
            <td>—</td>
            <td><strong>{totals.calories}</strong></td>
            <td><strong>{totals.protein}</strong></td>
            <td><strong>{totals.carbs}</strong></td>
            <td><strong>{totals.fat}</strong></td>
          </tr>
        </tbody>
      </table>

      <p className="meal-note">
        Values sourced from USDA FoodData Central. Portion sizes are suggestions — adjust to your needs.
      </p>
    </div>
  )
}