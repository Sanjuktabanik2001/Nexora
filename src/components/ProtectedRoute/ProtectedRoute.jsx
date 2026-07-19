import { useAuth0 } from '@auth0/auth0-react'
import { Navigate, Outlet } from 'react-router-dom'
import { useEffect } from 'react'
import { useAppContext } from '../../context/AppContext'

function ProtectedRoute() {
  const { isAuthenticated, isLoading } = useAuth0()
  const { user, loadUser, refreshDashboard, refreshTopics, loadReads } = useAppContext()

  useEffect(() => {
    if (isAuthenticated && !user) {
      loadUser().then(() => {
        refreshDashboard()
        refreshTopics()
        loadReads()
      })
    }
  }, [isAuthenticated, user])

  if (isLoading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', color: 'var(--text-secondary)' }}>
        Loading…
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  return <Outlet />
}

export default ProtectedRoute
