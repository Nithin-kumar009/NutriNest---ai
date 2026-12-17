// supabase.js — Supabase client and auth service for frontend
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

// Create client only if configured, otherwise create a mock client
let supabase = null
let isConfigured = false

if (supabaseUrl && supabaseAnonKey &&
    supabaseUrl !== 'https://your-project.supabase.co' &&
    supabaseAnonKey !== 'your-anon-key-here') {
  try {
    supabase = createClient(supabaseUrl, supabaseAnonKey)
    isConfigured = true
  } catch (e) {
    console.warn('Failed to create Supabase client:', e)
  }
} else {
  console.warn('Supabase not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env')
}

// Mock client for when Supabase is not configured
const mockSupabase = {
  auth: {
    signUp: async () => ({ data: { user: null, session: null }, error: new Error('Supabase not configured') }),
    signInWithPassword: async () => ({ data: { user: null, session: null }, error: new Error('Supabase not configured') }),
    signOut: async () => ({ error: new Error('Supabase not configured') }),
    getUser: async () => ({ data: { user: null } }),
    getSession: async () => ({ data: { session: null } }),
    onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
  },
  from: (table) => ({
    select: () => ({ eq: () => ({ single: async () => ({ data: null, error: new Error('Supabase not configured') }) }) }),
    insert: () => ({ select: () => ({ single: async () => ({ data: null, error: new Error('Supabase not configured') }) }) }),
    update: () => ({ eq: () => ({ select: () => ({ single: async () => ({ data: null, error: new Error('Supabase not configured') }) }) }) }),
    upsert: () => ({ select: () => ({ single: async () => ({ data: null, error: new Error('Supabase not configured') }) }) }),
    delete: () => ({ eq: () => ({ error: new Error('Supabase not configured') }) }),
  }),
}

export const supabaseClient = supabase || mockSupabase
export const isSupabaseConfigured = isConfigured


// Auth helpers
export const authService = {
  // Register new user
  async register(email, password, fullName) {
    const { data, error } = await supabaseClient.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName } }
    })
    if (error) throw error
    return data
  },

  // Login user
  async login(email, password) {
    const { data, error } = await supabaseClient.auth.signInWithPassword({ email, password })
    if (error) throw error
    return data
  },

  // Logout user
  async logout() {
    const { error } = await supabaseClient.auth.signOut()
    if (error) throw error
  },

  // Get current user
  async getUser() {
    const { data: { user } } = await supabaseClient.auth.getUser()
    return user
  },

  // Get session
  async getSession() {
    const { data: { session } } = await supabaseClient.auth.getSession()
    return session
  },

  // Listen for auth changes
  onAuthStateChange(callback) {
    return supabaseClient.auth.onAuthStateChange(callback)
  },

  // Update user profile (upsert - creates if not exists)
  async updateProfile(updates) {
    const { data: { user } } = await supabaseClient.auth.getUser()
    if (!user) throw new Error('Not authenticated')

    const { data, error } = await supabaseClient
      .from('profiles')
      .upsert({ ...updates, id: user.id })
      .select()
      .single()

    if (error) throw error
    return data
  },

  // Get user profile
  async getProfile() {
    const { data: { user } } = await supabaseClient.auth.getUser()
    if (!user) throw new Error('Not authenticated')

    const { data, error } = await supabaseClient
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single()

    if (error) throw error
    return data
  }
}


// Profile helpers
export const profileService = {
  async get(userId) {
    const { data, error } = await supabaseClient
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single()
    if (error) throw error
    return data
  },

  async upsert(profile) {
    const { data, error } = await supabaseClient
      .from('profiles')
      .upsert(profile)
      .select()
      .single()
    if (error) throw error
    return data
  }
}


// Meal plan helpers
export const mealPlanService = {
  async getLatest(userId) {
    const { data, error } = await supabaseClient
      .from('meal_plans')
      .select('*')
      .eq('user_id', userId)
      .eq('is_active', true)
      .order('generated_at', { ascending: false })
      .limit(1)
      .single()
    if (error && error.code !== 'PGRST116') throw error // PGRST116 = no rows
    return data
  },

  async create(plan) {
    const { data, error } = await supabaseClient
      .from('meal_plans')
      .insert(plan)
      .select()
      .single()
    if (error) throw error
    return data
  }
}


// Meal tracking helpers
export const trackingService = {
  async getByDate(userId, date) {
    const { data, error } = await supabaseClient
      .from('meal_tracking')
      .select('*')
      .eq('user_id', userId)
      .eq('date', date)
      .order('logged_at', { ascending: true })
    if (error) throw error
    return data
  },

  async add(entry) {
    const { data, error } = await supabaseClient
      .from('meal_tracking')
      .insert(entry)
      .select()
      .single()
    if (error) throw error
    return data
  },

  async remove(id) {
    const { error } = await supabaseClient
      .from('meal_tracking')
      .delete()
      .eq('id', id)
    if (error) throw error
  },

  async clearDay(userId, date) {
    const { error } = await supabaseClient
      .from('meal_tracking')
      .delete()
      .eq('user_id', userId)
      .eq('date', date)
    if (error) throw error
  }
}