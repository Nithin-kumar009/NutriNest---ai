// Exercise.jsx — exercise recommendations page
import { useState, useEffect } from 'react'
import Card from '../components/Card'
import { useAuth } from '../context/AuthContext'
import './Exercise.css'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

export default function Exercise() {
  const { user, profile } = useAuth()
  const [exercisePlan, setExercisePlan] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Fetch exercise plan from backend
  useEffect(() => {
    const fetchExercisePlan = async () => {
      if (!user || !profile) {
        setLoading(false)
        return
      }

      try {
        const response = await fetch(`${API_URL}/api/exercise/recommendations`, {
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

        if (response.ok) {
          const data = await response.json()
          setExercisePlan(data)
        } else {
          setError('Failed to load exercise plan')
        }
      } catch (e) {
        console.error('Failed to fetch exercise plan:', e)
        setError('Failed to load exercise plan')
      } finally {
        setLoading(false)
      }
    }

    fetchExercisePlan()
  }, [user, profile])

  // Fallback mock data if API unavailable
  const mockExercisePlan = {
    overview: {
      level: 'Moderate',
      goal: 'Weight Loss',
      weeklyTarget: '150-300 min moderate / 75-150 min vigorous',
    },
    recommendations: [
      {
        id: 'cardio',
        category: 'Cardiovascular',
        icon: '🏃',
        activities: [
          {
            name: 'Brisk Walking',
            duration: '30-45 min',
            frequency: '5 days/week',
            intensity: 'Moderate (60-70% max HR)',
            calories: '150-250/session',
            notes: 'Low impact, easy to start. Increase pace weekly.',
          },
          {
            name: 'Cycling (stationary or outdoor)',
            duration: '30-40 min',
            frequency: '3 days/week',
            intensity: 'Moderate-Vigorous',
            calories: '200-350/session',
            notes: 'Joint-friendly. Good for variety.',
          },
          {
            name: 'Swimming',
            duration: '30 min',
            frequency: '2 days/week',
            intensity: 'Moderate',
            calories: '200-300/session',
            notes: 'Full-body, zero impact. Excellent if joint issues.',
          },
        ],
      },
      {
        id: 'strength',
        category: 'Strength Training',
        icon: '💪',
        activities: [
          {
            name: 'Full-Body Bodyweight Circuit',
            duration: '25-30 min',
            frequency: '3 days/week (non-consecutive)',
            intensity: 'Moderate (RPE 6-7/10)',
            exercises: [
              'Bodyweight Squats: 3×12-15',
              'Push-ups (knees ok): 3×8-12',
              'Glute Bridges: 3×15',
              'Plank: 3×30-45 sec',
              'Bird-Dog: 3×10/side',
              'Standing Rows (band): 3×12',
            ],
            notes: 'Preserves muscle during weight loss. Progress by adding reps/time.',
          },
          {
            name: 'Dumbbell / Resistance Band Routine',
            duration: '30-35 min',
            frequency: '2-3 days/week',
            intensity: 'Moderate',
            exercises: [
              'Goblet Squats: 3×10-12',
              'Dumbbell Rows: 3×10-12',
              'Overhead Press: 3×8-10',
              'Romanian Deadlifts: 3×10-12',
              'Farmer Carry: 3×30 sec',
            ],
            notes: 'Add when bodyweight becomes easy. Start light, focus on form.',
          },
        ],
      },
      {
        id: 'flexibility',
        category: 'Flexibility & Mobility',
        icon: '🧘',
        activities: [
          {
            name: 'Daily Mobility Flow',
            duration: '10-15 min',
            frequency: 'Daily (morning or post-workout)',
            moves: [
              'Cat-Cow: 1 min',
              'Thread the Needle: 30 sec/side',
              'Hip Circles: 30 sec/side',
              'Ankle Rocks: 30 sec/side',
              'Shoulder Rolls: 1 min',
              'Neck Circles: 30 sec',
            ],
            notes: 'Improves movement quality, reduces injury risk.',
          },
          {
            name: 'Yoga / Stretching Session',
            duration: '20-30 min',
            frequency: '1-2 days/week',
            focus: 'Full body, hold stretches 30-60 sec',
            notes: 'Supports recovery and stress management.',
          },
        ],
      },
    ],
    weeklySchedule: [
      { day: 'Monday', focus: 'Cardio + Mobility', details: 'Brisk walk 35 min + 10 min mobility' },
      { day: 'Tuesday', focus: 'Strength (Full Body)', details: 'Bodyweight circuit 3×12-15' },
      { day: 'Wednesday', focus: 'Active Recovery', details: 'Walk 20 min + stretching 15 min' },
      { day: 'Thursday', focus: 'Cardio + Core', details: 'Cycle 30 min + plank variations' },
      { day: 'Friday', focus: 'Strength (Full Body)', details: 'Bodyweight circuit or dumbbells' },
      { day: 'Saturday', focus: 'Long Cardio / Sport', details: 'Hike, swim, or sport 45-60 min' },
      { day: 'Sunday', focus: 'Rest / Gentle Yoga', details: 'Optional 20 min yoga or complete rest' },
    ],
    safetyNotes: [
      'Get medical clearance before starting if you have heart conditions, uncontrolled blood pressure, joint injuries, or are new to exercise.',
      'Start at the lower end of duration/intensity and progress by ~10% per week.',
      'Stop if you feel chest pain, dizziness, sharp joint pain, or excessive shortness of breath.',
      'Stay hydrated. Drink water before, during, and after exercise.',
      'Warm up 5-10 min before each session; cool down with stretching.',
      'Strength train on non-consecutive days to allow muscle recovery.',
      'This is general guidance, not a prescribed rehabilitation program.',
    ],
  }

  const data = exercisePlan || mockExercisePlan

  if (loading) return <div className="loading">Loading exercise plan...</div>

  return (
    <div className="exercise-page">
      <header className="page-header">
        <h1 className="page-title">Exercise Recommendations</h1>
        <p className="page-subtitle">
          Personalized for your activity level, fitness goal, and health profile
        </p>
      </header>

      {/* Overview */}
      <Card title="Your Exercise Profile" icon="📋">
        <div className="overview-grid">
          <div className="overview-item">
            <span className="overview-label">Activity Level</span>
            <span className="overview-value">{data.overview?.level || data.overview.level}</span>
          </div>
          <div className="overview-item">
            <span className="overview-label">Primary Goal</span>
            <span className="overview-value">{data.overview?.goal || data.overview.goal}</span>
          </div>
          <div className="overview-item">
            <span className="overview-label">Weekly Target</span>
            <span className="overview-value">{data.overview?.weekly_target || data.overview.weeklyTarget}</span>
          </div>
        </div>
      </Card>

      {/* Recommendations by category */}
      {data.recommendations?.map((cat) => (
        <Card key={cat.id} title={`${cat.icon} ${cat.category}`} icon={cat.icon}>
          {cat.activities?.map((act, i) => (
            <div key={i} className="activity-card">
              <h3 className="activity-name">{act.name}</h3>
              <div className="activity-meta">
                {act.duration && <span>⏱️ {act.duration}</span>}
                {act.frequency && <span>📅 {act.frequency}</span>}
                {act.intensity && <span>📊 {act.intensity}</span>}
                {act.calories && <span>🔥 ~{act.calories}</span>}
              </div>
              {act.exercises && (
                <ul className="exercise-list">
                  {act.exercises.map((ex, j) => (
                    <li key={j}>{ex}</li>
                  ))}
                </ul>
              )}
              {act.moves && (
                <ul className="exercise-list">
                  {act.moves.map((mv, j) => (
                    <li key={j}>{mv}</li>
                  ))}
                </ul>
              )}
              {act.focus && (
                <p className="activity-focus"><strong>Focus:</strong> {act.focus}</p>
              )}
              {act.notes && <p className="activity-notes">{act.notes}</p>}
            </div>
          ))}
        </Card>
      ))}

      {/* Weekly Schedule */}
      <Card title="📅 Sample Weekly Schedule" icon="📅">
        <div className="schedule">
          {(data.weekly_schedule || data.weeklySchedule || []).map((day, i) => (
            <div key={i} className="schedule-day">
              <div className="schedule-day-name">{day.day}</div>
              <div className="schedule-day-focus">{day.focus}</div>
              <div className="schedule-day-details">{day.details}</div>
            </div>
          ))}
        </div>
      </Card>

      {/* Safety Notes */}
      <Card title="⚠️ Important Safety Notes" icon="⚠️">
        <ul className="safety-list">
          {(data.safety_notes || data.safetyNotes || []).map((note, i) => (
            <li key={i}>{note}</li>
          ))}
        </ul>
        <p className="medical-disclaimer">
          <strong>Disclaimer:</strong> These are general physical activity suggestions for healthy adults.
          They are not medical prescriptions. If you have a diagnosed condition, injury, or are unsure
          about starting exercise, consult a qualified healthcare professional before beginning.
        </p>
      </Card>
    </div>
  )
}