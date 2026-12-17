// api.js — Frontend API service for backend communication
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

async function request(endpoint, options = {}) {
  const response = await fetch(`${API_URL}${endpoint}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  })

  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: 'Request failed' }))
    throw new Error(error.detail || `HTTP ${response.status}`)
  }

  return response.json()
}

export const api = {
  // Health
  health: () => request('/api/health'),

  // Nutrition - USDA FoodData Central
  searchFoods: (query, pageSize = 20, pageNumber = 1) =>
    request(`/api/nutrition/search?query=${encodeURIComponent(query)}&page_size=${pageSize}&page_number=${pageNumber}`),

  getFoodNutrients: (fdcId) =>
    request(`/api/nutrition/${fdcId}`),

  // Recommendations
  getMealPlan: (profile) =>
    request('/api/recommendations/meal-plan', {
      method: 'POST',
      body: JSON.stringify(profile),
    }),

  // Exercise
  getExerciseRecommendations: (profile) =>
    request('/api/exercise/recommendations', {
      method: 'POST',
      body: JSON.stringify(profile),
    }),

  // AI Assistant
  chat: (message, profile, history) =>
    request('/api/assistant/chat', {
      method: 'POST',
      body: JSON.stringify({ message, profile, history }),
    }),

  // Auth
  register: (email, password, fullName) =>
    request('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password, full_name: fullName }),
    }),

  login: (email, password) =>
    request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  getUser: (token) =>
    request('/api/auth/user', {
      headers: { Authorization: `Bearer ${token}` },
    }),

  updateProfile: (token, updates) =>
    request('/api/auth/profile', {
      method: 'PUT',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify(updates),
    }),
}