import { Navigate, Routes, Route } from 'react-router-dom'
import { useAuthStore } from '../stores/useAuthStore'
import LoginPage from '../pages/LoginPage'
import DoctorPortalPage from '../pages/DoctorPortalPage'
import PharmacistConsolePage from '../pages/PharmacistConsolePage'
import AuditLogPage from '../pages/AuditLogPage'
import AppShell from '../components/layout/AppShell'

function ProtectedRoute({ children, allowedRoles }) {
  const { user } = useAuthStore()

  if (!user) {
    return <Navigate to="/login" replace />
  }

  if (!allowedRoles.includes(user.role)) {
    return <Navigate to="/login" replace />
  }

  return children
}

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/doctor"
        element={
          <ProtectedRoute allowedRoles={['DOCTOR']}>
            <AppShell>
              <DoctorPortalPage />
            </AppShell>
          </ProtectedRoute>
        }
      />
      <Route
        path="/pharmacist"
        element={
          <ProtectedRoute allowedRoles={['PHARMACIST']}>
            <AppShell>
              <PharmacistConsolePage />
            </AppShell>
          </ProtectedRoute>
        }
      />
      <Route
        path="/audit"
        element={
          <ProtectedRoute allowedRoles={['DOCTOR', 'PHARMACIST']}>
            <AppShell>
              <AuditLogPage />
            </AppShell>
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  )
}

export default AppRoutes