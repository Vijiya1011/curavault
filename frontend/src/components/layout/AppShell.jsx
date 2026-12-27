import { NavLink, useNavigate } from 'react-router-dom'
import { ShieldCheck, LogOut, Bell } from 'lucide-react'
import { useAuthStore } from '../../stores/useAuthStore'
import { useAlertUiStore } from '../../stores/useAlertUiStore'

export default function AppShell({ children }) {
  const user = useAuthStore((state) => state.user)
  const logout = useAuthStore((state) => state.logout)
  const unreadCount = useAlertUiStore((state) => state.unreadCount)
  const navigate = useNavigate()

  const portalPath = user?.role === 'DOCTOR' ? '/doctor' : '/pharmacist'

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <nav className="bg-white border-b border-slate-200 sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <ShieldCheck className="h-6 w-6 text-blue-600" />
              <span className="text-xl font-bold tracking-tight">CuraVault</span>
            </div>

            <div className="hidden md:flex items-center gap-4">
              <NavLink
                to={portalPath}
                end
                className={({ isActive }) =>
                  `px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                    isActive
                      ? 'bg-blue-50 text-blue-600'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`
                }
              >
                {user?.role === 'DOCTOR' ? 'Doctor Portal' : 'Pharmacist Console'}
              </NavLink>
              <NavLink
                to="/audit"
                className={({ isActive }) =>
                  `px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                    isActive
                      ? 'bg-blue-50 text-blue-600'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`
                }
              >
                Audit Log
              </NavLink>
            </div>

            <div className="flex items-center gap-3">
              <span className="px-2 py-1 text-xs font-medium bg-slate-100 text-slate-600 rounded">
                {user?.role}
              </span>
              {user?.role === 'PHARMACIST' && unreadCount > 0 && (
                <span className="flex items-center gap-1 px-2 py-1 text-xs font-medium bg-amber-50 text-amber-700 rounded border border-amber-100">
                  <Bell className="h-3 w-3" />
                  {unreadCount} unread
                </span>
              )}
              <button
                onClick={handleLogout}
                className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
              >
                <LogOut className="h-4 w-4" /> Switch Role
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex-grow">
        {children}
      </main>
    </div>
  )
}