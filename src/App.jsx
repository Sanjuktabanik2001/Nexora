import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth0 } from '@auth0/auth0-react'
import Login from './pages/Login/Login'
import Register from './pages/Register/Register'
import Dashboard from './pages/Dashboard/Dashboard'
import ProtectedRoute from './components/ProtectedRoute/ProtectedRoute'

function RootRedirect() {
  const { isLoading, isAuthenticated } = useAuth0()
  if (isLoading) return null
  return <Navigate to={isAuthenticated ? '/dashboard' : '/login'} replace />
}

function App() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/" element={<RootRedirect />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Protected routes — require login */}
      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/dashboard/topics" element={<Dashboard section="topics" />} />
        <Route path="/dashboard/quizzes" element={<Dashboard section="quizzes" />} />
        <Route path="/dashboard/flashcards" element={<Dashboard section="flashcards" />} />
        <Route path="/dashboard/documents" element={<Dashboard section="documents" />} />
        <Route path="/dashboard/profile" element={<Dashboard section="profile" />} />
      </Route>

      {/* Catch-all */}
      <Route path="*" element={<RootRedirect />} />
    </Routes>
  )
}

export default App

