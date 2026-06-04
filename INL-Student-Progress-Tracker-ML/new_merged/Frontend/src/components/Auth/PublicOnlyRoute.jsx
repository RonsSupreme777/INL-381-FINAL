import { Navigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

function PublicOnlyRoute({ children }) {
  const { isAuthenticated, isHydrating, user } = useAuth()

  if (isHydrating) {
    return <div className="route-loading">Loading session...</div>
  }

  if (isAuthenticated) {
    return <Navigate to={user?.role === 'student' ? '/student' : '/dashboard'} replace />
  }

  return children
}

export default PublicOnlyRoute
