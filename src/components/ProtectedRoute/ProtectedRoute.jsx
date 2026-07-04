import { Navigate, Outlet } from 'react-router-dom'

/**
 * ProtectedRoute
 * Checks if a user token exists in localStorage.
 * If yes  → render the child route (Outlet)
 * If no   → redirect to /login
 *
 * When we add the backend, this will also verify the token expiry.
 */
function ProtectedRoute() {
  const token = localStorage.getItem('token')

  if (!token) {
    return <Navigate to="/login" replace />
  }

  return <Outlet />
}

export default ProtectedRoute
