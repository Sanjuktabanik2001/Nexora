import { createContext, useContext, useReducer, useCallback } from 'react'
import { useAuth0 } from '@auth0/auth0-react'
import axios from 'axios'

const AppContext = createContext(null)

const initialState = {
  user: null,
  topicProgress: [],
  dashboardStats: null,
  reads: [],
  loading: { user: false, dashboard: false, topics: false },
  error: null,
}

function reducer(state, action) {
  switch (action.type) {
    case 'SET_USER':
      return { ...state, user: action.payload }
    case 'SET_TOPIC_PROGRESS':
      return { ...state, topicProgress: action.payload }
    case 'SET_DASHBOARD_STATS':
      return { ...state, dashboardStats: action.payload }
    case 'SET_READS':
      return { ...state, reads: action.payload }
    case 'SET_LOADING':
      return { ...state, loading: { ...state.loading, ...action.payload } }
    case 'SET_ERROR':
      return { ...state, error: action.payload }
    case 'RESET':
      return initialState
    default:
      return state
  }
}

export function AppContextProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState)
  const { getAccessTokenSilently, user: auth0User } = useAuth0()

  const getToken = useCallback(() =>
    getAccessTokenSilently({
      authorizationParams: { audience: import.meta.env.VITE_AUTH0_AUDIENCE },
    }),
    [getAccessTokenSilently]
  )

  const API_BASE = import.meta.env.VITE_API_BASE_URL || ''

  const authAxios = useCallback(async (method, path, data) => {
    const token = await getToken()
    return axios({ method, url: `${API_BASE}/api${path}`, data, headers: { Authorization: `Bearer ${token}` } })
  }, [getToken])

  const loadUser = useCallback(async () => {
    dispatch({ type: 'SET_LOADING', payload: { user: true } })
    try {
      const res = await authAxios('get', '/user/me')
      let dbUser = res.data

      // Auto-sync name/picture from Auth0 ID token if DB has the fallback default
      if (auth0User) {
        const updates = {}
        if (!dbUser.name || dbUser.name === 'Learner' || dbUser.name?.includes('@')) {
          // Prefer given_name, then name if not an email, then nickname (email prefix)
          const resolvedName =
            auth0User.given_name ||
            (!auth0User.name?.includes('@') ? auth0User.name : null) ||
            auth0User.nickname ||
            auth0User.email?.split('@')[0]
          if (resolvedName) updates.name = resolvedName
        }
        if (!dbUser.picture && auth0User.picture) updates.picture = auth0User.picture
        if (!dbUser.email && auth0User.email) updates.email = auth0User.email
        if (Object.keys(updates).length > 0) {
          const syncRes = await authAxios('patch', '/user/me', updates)
          dbUser = syncRes.data
        }
      }

      dispatch({ type: 'SET_USER', payload: dbUser })
    } catch (err) {
      dispatch({ type: 'SET_ERROR', payload: err.message })
    } finally {
      dispatch({ type: 'SET_LOADING', payload: { user: false } })
    }
  }, [authAxios, auth0User])

  const refreshDashboard = useCallback(async () => {
    dispatch({ type: 'SET_LOADING', payload: { dashboard: true } })
    try {
      const res = await authAxios('get', '/dashboard')
      dispatch({ type: 'SET_DASHBOARD_STATS', payload: res.data })
    } catch (err) {
      dispatch({ type: 'SET_ERROR', payload: err.message })
    } finally {
      dispatch({ type: 'SET_LOADING', payload: { dashboard: false } })
    }
  }, [authAxios])

  const refreshTopics = useCallback(async () => {
    dispatch({ type: 'SET_LOADING', payload: { topics: true } })
    try {
      const res = await authAxios('get', '/progress/topics')
      dispatch({ type: 'SET_TOPIC_PROGRESS', payload: res.data })
    } catch (err) {
      dispatch({ type: 'SET_ERROR', payload: err.message })
    } finally {
      dispatch({ type: 'SET_LOADING', payload: { topics: false } })
    }
  }, [authAxios])

  const loadReads = useCallback(async () => {
    try {
      const res = await authAxios('get', '/documents/reads')
      dispatch({ type: 'SET_READS', payload: res.data })
    } catch {
      // non-critical, silently ignore
    }
  }, [authAxios])

  const updateUserProfile = useCallback(async (updates) => {
    const res = await authAxios('patch', '/user/me', updates)
    dispatch({ type: 'SET_USER', payload: res.data })
    return res.data
  }, [authAxios])

  const resetContext = useCallback(() => dispatch({ type: 'RESET' }), [])

  return (
    <AppContext.Provider value={{
      ...state,
      authAxios,
      loadUser,
      refreshDashboard,
      refreshTopics,
      loadReads,
      updateUserProfile,
      resetContext,
    }}>
      {children}
    </AppContext.Provider>
  )
}

export function useAppContext() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useAppContext must be used inside AppContextProvider')
  return ctx
}
