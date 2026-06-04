import { Navigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

function RoleRoute({ children, allowedRoles = [] }) {
  const { user } = useAuth()
  const role = user?.role

  if (!role) {
    return <Navigate to="/login" replace />
  }

  if (!allowedRoles.includes(role)) {
    return <Navigate to={role === 'student' ? '/student' : '/dashboard'} replace />
  }

  return children
}

export default RoleRoute
