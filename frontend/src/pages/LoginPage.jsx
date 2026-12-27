import { useAuthStore } from '../stores/useAuthStore'
import { useNavigate } from 'react-router-dom'
import { ShieldCheck, Stethoscope, UserShield } from 'lucide-react'

export default function LoginPage() {
  const loginAs = useAuthStore((state) => state.loginAs)
  const navigate = useNavigate()

  const handleLogin = (role) => {
    loginAs(role)
    navigate(role === 'DOCTOR' ? '/doctor' : '/pharmacist')
  }

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center">
      <div className="w-full max-w-md px-4">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-lg p-8">
          <div className="flex items-center gap-3 mb-6">
            <ShieldCheck className="h-8 w-8 text-blue-600" />
            <span className="text-2xl font-bold tracking-tight">CuraVault</span>
          </div>

          <h2 className="text-xl font-semibold text-slate-900 mb-2">Sign in as</h2>
          <p className="text-sm text-slate-500 mb-8">
            Choose your role to enter the clinical dashboard
          </p>

          <div className="space-y-3">
            <button
              type="button"
              onClick={() => handleLogin('DOCTOR')}
              className="w-full flex items-center gap-3 px-4 py-3 text-left bg-blue-50 border border-blue-100 rounded-xl text-blue-700 font-medium hover:bg-blue-100 transition-colors"
            >
              <div className="p-2 rounded bg-blue-100 text-blue-600">
                <Stethoscope className="h-5 w-5" />
              </div>
              <div>
                <div className="font-medium">Doctor Portal</div>
                <div className="text-xs text-slate-500">Prescribe &amp; review patients</div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => handleLogin('PHARMACIST')}
              className="w-full flex items-center gap-3 px-4 py-3 text-left bg-white border border-slate-200 rounded-xl text-slate-700 font-medium hover:bg-slate-50 transition-colors"
            >
              <div className="p-2 rounded bg-slate-100 text-slate-600">
                <UserShield className="h-5 w-5" />
              </div>
              <div>
                <div className="font-medium">Pharmacist Console</div>
                <div className="text-xs text-slate-500">Manage alerts &amp; overrides</div>
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}