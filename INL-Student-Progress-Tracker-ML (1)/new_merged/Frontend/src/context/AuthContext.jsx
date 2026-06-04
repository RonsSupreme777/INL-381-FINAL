import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { clearSession, getCurrentUser, getStoredSession, login as loginRequest, persistSession } from '../services/authService'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [token, setToken] = useState(null)
  const [user, setUser] = useState(null)
  const [isHydrating, setIsHydrating] = useState(true)

  useEffect(() => {
    const restoreSession = async () => {
      const session = getStoredSession()
      if (!session?.token) {
        setIsHydrating(false)
        return
      }

      try {
        const currentUser = await getCurrentUser(session.token)
        setToken(session.token)
        setUser(currentUser)
      } catch {
        clearSession()
      } finally {
        setIsHydrating(false)
      }
    }

    restoreSession()
  }, [])

  // ✅ REMOVED 'role' from the parameters here
  const login = useCallback(async ({ email, password }) => {
    const session = await loginRequest({ email, password }) 
    persistSession(session)
    setToken(session.token)
    setUser(session.user)
    return session
  }, [])

  const logout = useCallback(() => {
    clearSession()
    setToken(null)
    setUser(null)
  }, [])

  const value = useMemo(
    () => ({
      token,
      user,
      isAuthenticated: Boolean(token),
      isHydrating,
      login,
      logout,
    }),
    [token, user, isHydrating, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}