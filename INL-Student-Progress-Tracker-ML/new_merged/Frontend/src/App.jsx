import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import LoginPage from './components/LoginPage/LoginPage'
import DashboardPage from './components/Dashboard/DashboardPage'
import StudentDirectoryPage from './components/Dashboard/StudentDirectoryPage'
import RiskAnalyticsPage from './components/Dashboard/RiskAnalyticsPage'
import SettingsPage from './components/Dashboard/SettingsPage'
import StudentHomePage from './components/Student/StudentHomePage'
import StudentAcademicPage from './components/Student/StudentAcademicPage'
import StudentSupportPage from './components/Student/StudentSupportPage'
import ProtectedRoute from './components/Auth/ProtectedRoute'
import PublicOnlyRoute from './components/Auth/PublicOnlyRoute'
import RoleRoute from './components/Auth/RoleRoute'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/login"
          element={
            <PublicOnlyRoute>
              <LoginPage />
            </PublicOnlyRoute>
          }
        />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <RoleRoute allowedRoles={['lecturer']}>
                <DashboardPage />
              </RoleRoute>
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/students"
          element={
            <ProtectedRoute>
              <RoleRoute allowedRoles={['lecturer']}>
                <StudentDirectoryPage />
              </RoleRoute>
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/analytics"
          element={
            <ProtectedRoute>
              <RoleRoute allowedRoles={['lecturer']}>
                <RiskAnalyticsPage />
              </RoleRoute>
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/settings"
          element={
            <ProtectedRoute>
              <RoleRoute allowedRoles={['lecturer']}>
                <SettingsPage />
              </RoleRoute>
            </ProtectedRoute>
          }
        />
        <Route
          path="/student"
          element={
            <ProtectedRoute>
              <RoleRoute allowedRoles={['student']}>
                <StudentHomePage />
              </RoleRoute>
            </ProtectedRoute>
          }
        />
        <Route
          path="/student/academic"
          element={
            <ProtectedRoute>
              <RoleRoute allowedRoles={['student']}>
                <StudentAcademicPage />
              </RoleRoute>
            </ProtectedRoute>
          }
        />
        <Route
          path="/student/support"
          element={
            <ProtectedRoute>
              <RoleRoute allowedRoles={['student']}>
                <StudentSupportPage />
              </RoleRoute>
            </ProtectedRoute>
          }
        />
        <Route path="/" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
