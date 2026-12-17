// App.jsx — the router for NUTRINEST AI.
// Each URL is mapped to one page component from the pages/ folder.
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/Layout'
import Landing from './pages/Landing'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import Profile from './pages/Profile'
import Diet from './pages/Diet'
import Exercise from './pages/Exercise'
import Tracking from './pages/Tracking'
import Assistant from './pages/Assistant'
import { useAuth } from './context/AuthContext'

// Protected route using Supabase auth context
function ProtectedRoute({ children }) {
  const { isAuthenticated, loading, profile } = useAuth()

  if (loading) {
    return <div className="loading">Loading...</div>
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  // Redirect to profile if profile doesn't exist (incomplete onboarding)
  if (!profile && !window.location.pathname.includes('/profile')) {
    return <Navigate to="/profile" replace />
  }

  return children
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public pages */}
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Protected pages — wrapped in Layout with sidebar */}
        <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/diet" element={<Diet />} />
          <Route path="/exercise" element={<Exercise />} />
          <Route path="/tracking" element={<Tracking />} />
          <Route path="/assistant" element={<Assistant />} />
        </Route>

        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}