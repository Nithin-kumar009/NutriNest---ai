// Tracking.jsx — meal tracking page
import { useState, useEffect, useCallback } from 'react'
import Card from '../components/Card'
import { Input, Select } from '../components/FormFields'
import { api } from '../services/api'
import './Tracking.css'

const mealTypes = [
  { value: 'breakfast', label: 'Breakfast' },
  { value: 'morning_snack', label: 'Morning Snack' },
  { value: 'lunch', label: 'Lunch' },
  { value: 'evening_snack', label: 'Evening Snack' },
  { value: 'dinner', label: 'Dinner' },
]

// Daily targets (mock - would come from user profile in real app)
const dailyTargets = { calories: 2100, protein: 140, carbs: 210, fat: 70 }

export default function Tracking() {
  const [loggedMeals, setLoggedMeals] = useState(() => {
    const stored = localStorage.getItem('loggedMeals')
    return stored ? JSON.parse(stored) : []
  })
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedMealType, setSelectedMealType] = useState('breakfast')
  const [customFood, setCustomFood] = useState({ name: '', portion: '', calories: '', protein: '', carbs: '', fat: '' })
  const [showCustom, setShowCustom] = useState(false)
  const [usdaResults, setUsdaResults] = useState([])
  const [searching, setSearching] = useState(false)
  const [searchError, setSearchError] = useState(null)

  // Persist to localStorage
  useEffect(() => {
    localStorage.setItem('loggedMeals', JSON.stringify(loggedMeals))
  }, [loggedMeals])

  // Calculate totals
  const totals = loggedMeals.reduce(
    (acc, item) => ({
      calories: acc.calories + item.calories,
      protein: acc.protein + item.protein,
      carbs: acc.carbs + item.carbs,
      fat: acc.fat + item.fat,
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  )

  // Debounced USDA search
  const searchUsda = useCallback(async (query) => {
    if (!query.trim() || query.length < 2) {
      setUsdaResults([])
      return
    }
    setSearching(true)
    setSearchError(null)
    try {
      const results = await api.searchFoods(query, 10)
      setUsdaResults(results)
    } catch (e) {
      setSearchError(e.message)
      setUsdaResults([])
    } finally {
      setSearching(false)
    }
  }, [])

  // Trigger search when query changes (with debounce)
  useEffect(() => {
    const timer = setTimeout(() => searchUsda(searchQuery), 300)
    return () => clearTimeout(timer)
  }, [searchQuery, searchUsda])

  const addFood = (food) => {
    // Extract macros from USDA result
    const calories = food.nutrients?.find(n => n.name === 'Energy')?.value ||
                     food.nutrients?.find(n => n.name === 'Calories')?.value || 0
    const protein = food.nutrients?.find(n => n.name === 'Protein')?.value || 0
    const fat = food.nutrients?.find(n => n.name === 'Total lipid (fat)')?.value ||
                food.nutrients?.find(n => n.name === 'Fat')?.value || 0
    const carbs = food.nutrients?.find(n => n.name === 'Carbohydrate, by difference')?.value ||
                  food.nutrients?.find(n => n.name === 'Carbohydrate')?.value || 0

    const entry = {
      id: Date.now(),
      name: food.description,
      portion: '100g', // Default portion
      calories: Math.round(calories),
      protein: Math.round(protein * 10) / 10,
      carbs: Math.round(carbs * 10) / 10,
      fat: Math.round(fat * 10) / 10,
      mealType: selectedMealType,
      date: new Date().toISOString().split('T')[0],
      fdc_id: food.fdc_id,
      completed: false, // Track completion status
    }
    setLoggedMeals((prev) => [...prev, entry])
    setSearchQuery('')
    setUsdaResults([])
  }

  const toggleComplete = (id) => {
    setLoggedMeals((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, completed: !item.completed } : item
      )
    )
  }

  const addCustomFood = (e) => {
    e.preventDefault()
    const food = {
      name: customFood.name,
      portion: customFood.portion,
      calories: parseFloat(customFood.calories) || 0,
      protein: parseFloat(customFood.protein) || 0,
      carbs: parseFloat(customFood.carbs) || 0,
      fat: parseFloat(customFood.fat) || 0,
      completed: false,
    }
    addFood({ ...food, description: food.name, nutrients: [] })
    setCustomFood({ name: '', portion: '', calories: '', protein: '', carbs: '', fat: '' })
    setShowCustom(false)
  }

  const removeFood = (id) => {
    setLoggedMeals((prev) => prev.filter((item) => item.id !== id))
  }

  const getMealsByType = (type) =>
    loggedMeals.filter((item) => item.mealType === type)

  const clearDay = () => {
    if (window.confirm('Clear all meals logged today?')) {
      setLoggedMeals([])
    }
  }

  return (
    <div className="tracking-page">
      <header className="page-header">
        <h1 className="page-title">Meal Tracking</h1>
        <p className="page-subtitle">Log your meals to track daily nutrition</p>
      </header>

      {/* Daily Summary */}
      <section className="daily-summary" aria-labelledby="daily-title">
        <h2 id="daily-title" className="sr-only">Daily Nutrition Summary</h2>
        <SummaryCard label="Calories" value={totals.calories} target={dailyTargets.calories} unit="kcal" color="#2E7D32" />
        <SummaryCard label="Protein" value={totals.protein} target={dailyTargets.protein} unit="g" color="#1565C0" />
        <SummaryCard label="Carbs" value={totals.carbs} target={dailyTargets.carbs} unit="g" color="#F57C00" />
        <SummaryCard label="Fat" value={totals.fat} target={dailyTargets.fat} unit="g" color="#C62828" />
      </section>

      {/* Add Food Section */}
      <Card title="Add Food" icon="➕">
        <div className="add-food-section">
          {/* Search from USDA */}
          <div className="search-section">
            <h3 className="subsection-title">Search USDA FoodData Central</h3>
            <div className="search-row">
              <Input
                id="food-search"
                label="Search foods"
                type="search"
                placeholder="Type to search (e.g., chicken, rice, apple)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="meal-type-selector">
              <label className="label" htmlFor="meal-type">Add to meal</label>
              <Select
                id="meal-type"
                value={selectedMealType}
                onChange={(e) => setSelectedMealType(e.target.value)}
                options={mealTypes}
              />
            </div>
            {searchError && (
              <p className="search-error">Search failed: {searchError}</p>
            )}
            <div className="food-results">
              {searching && <p className="searching">Searching USDA database...</p>}
              {usdaResults.slice(0, 8).map((food) => (
                <button
                  key={food.fdc_id}
                  type="button"
                  className="food-result"
                  onClick={() => addFood(food)}
                >
                  <div className="food-info">
                    <strong>{food.description}</strong>
                    <span>{food.data_type} • {food.food_category || 'Uncategorized'}</span>
                  </div>
                  <span className="add-btn">Add</span>
                </button>
              ))}
              {searchQuery && usdaResults.length === 0 && !searching && (
                <p className="no-results">No foods found. Try a different search or add custom.</p>
              )}
            </div>
          </div>

          {/* Custom food entry */}
          <div className="custom-section">
            <button
              type="button"
              className="btn btn--outline btn--sm"
              onClick={() => setShowCustom(!showCustom)}
            >
              {showCustom ? 'Cancel' : 'Add Custom Food'} +
            </button>
            {showCustom && (
              <form onSubmit={addCustomFood} className="custom-form">
                <div className="form-row two-col">
                  <Input
                    id="custom-name"
                    label="Food Name"
                    value={customFood.name}
                    onChange={(e) => setCustomFood((p) => ({ ...p, name: e.target.value }))}
                    required
                    placeholder="e.g., Homemade smoothie"
                  />
                  <Input
                    id="custom-portion"
                    label="Portion"
                    value={customFood.portion}
                    onChange={(e) => setCustomFood((p) => ({ ...p, portion: e.target.value }))}
                    required
                    placeholder="e.g., 250ml"
                  />
                </div>
                <div className="form-row four-col">
                  <Input
                    id="custom-calories"
                    label="Calories"
                    type="number"
                    value={customFood.calories}
                    onChange={(e) => setCustomFood((p) => ({ ...p, calories: e.target.value }))}
                    required
                    step="0.1"
                    min="0"
                  />
                  <Input
                    id="custom-protein"
                    label="Protein (g)"
                    type="number"
                    value={customFood.protein}
                    onChange={(e) => setCustomFood((p) => ({ ...p, protein: e.target.value }))}
                    step="0.1"
                    min="0"
                  />
                  <Input
                    id="custom-carbs"
                    label="Carbs (g)"
                    type="number"
                    value={customFood.carbs}
                    onChange={(e) => setCustomFood((p) => ({ ...p, carbs: e.target.value }))}
                    step="0.1"
                    min="0"
                  />
                  <Input
                    id="custom-fat"
                    label="Fat (g)"
                    type="number"
                    value={customFood.fat}
                    onChange={(e) => setCustomFood((p) => ({ ...p, fat: e.target.value }))}
                    step="0.1"
                    min="0"
                  />
                </div>
                <button type="submit" className="btn btn--primary btn--sm">Add Custom Food</button>
              </form>
            )}
          </div>
        </div>
      </Card>

      {/* Logged Meals by Type */}
      <section className="logged-section" aria-labelledby="logged-title">
        <div className="section-header">
          <h2 id="logged-title" className="section-title">Today's Log</h2>
          {loggedMeals.length > 0 && (
            <button type="button" className="btn btn--outline btn--sm" onClick={clearDay}>
              Clear Day
            </button>
          )}
        </div>

        {loggedMeals.length === 0 ? (
          <div className="empty-state">
            <p>No meals logged yet. Search for a food above or add a custom entry.</p>
          </div>
        ) : (
          mealTypes.map((meal) => {
            const meals = getMealsByType(meal.value)
            if (meals.length === 0) return null
            const mealTotals = meals.reduce(
              (acc, item) => ({
                calories: acc.calories + item.calories,
                protein: acc.protein + item.protein,
                carbs: acc.carbs + item.carbs,
                fat: acc.fat + item.fat,
              }),
              { calories: 0, protein: 0, carbs: 0, fat: 0 }
            )
            return (
              <Card key={meal.value} title={`${meal.label} (${mealTotals.calories} kcal)`} className="meal-log-card">
                <ul className="logged-list">
                  {meals.map((item) => (
                    <li key={item.id} className={`logged-item ${item.completed ? 'completed' : ''}`}>
                      <div className="logged-checkbox">
                        <input
                          type="checkbox"
                          checked={item.completed}
                          onChange={() => toggleComplete(item.id)}
                          aria-label={`Mark ${item.name} as complete`}
                        />
                      </div>
                      <div className="logged-food">
                        <strong>{item.name}</strong>
                        <span>{item.portion}</span>
                        {item.fdc_id && <span className="usda-badge">USDA</span>}
                      </div>
                      <div className="logged-macros">
                        <span>{item.calories} kcal</span>
                        <span>P: {item.protein}g</span>
                        <span>C: {item.carbs}g</span>
                        <span>F: {item.fat}g</span>
                      </div>
                      <button
                        type="button"
                        className="btn-icon"
                        onClick={() => removeFood(item.id)}
                        aria-label={`Remove ${item.name}`}
                      >
                        ✕
                      </button>
                    </li>
                  ))}
                </ul>
              </Card>
            )
          })
        )}

        {/* Weekly Summary (mock for Phase 2) */}
        <Card title="📊 Weekly Summary (Demo)" icon="📊">
          <p className="card-description">
            Phase 7 will connect real weekly data from the backend.
          </p>
          <div className="weekly-mock">
            <div className="weekly-day"><span>Mon</span><strong>1,950 kcal</strong></div>
            <div className="weekly-day"><span>Tue</span><strong>2,080 kcal</strong></div>
            <div className="weekly-day"><span>Wed</span><strong>2,120 kcal</strong></div>
            <div className="weekly-day"><span>Thu</span><strong>1,890 kcal</strong></div>
            <div className="weekly-day"><span>Fri</span><strong>2,010 kcal</strong></div>
            <div className="weekly-day"><span>Sat</span><strong>2,200 kcal</strong></div>
            <div className="weekly-day"><span>Sun</span><strong>1,750 kcal</strong></div>
          </div>
        </Card>
      </section>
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