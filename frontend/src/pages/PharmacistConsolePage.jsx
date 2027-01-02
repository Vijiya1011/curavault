import { useMemo, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { MOCK_ALERTS } from '../api/mockData'
import axiosClient from '../api/axiosClient'
import { USE_MOCK } from '../api/axiosClient'
import { useStompAlerts } from '../features/alerts/useStompAlerts'
import { useAlertUiStore } from '../stores/useAlertUiStore'
import OverrideModal from '../features/alerts/OverrideModal'
import { Bell, ShieldAlert, Clock } from 'lucide-react'

const SEVERITY_CONFIG = {
  HIGH: { label: 'HIGH', color: 'bg-red-100 border-red-200 text-red-700', dot: 'bg-red-500' },
  MODERATE: { label: 'MODERATE', color: 'bg-amber-100 border-amber-200 text-amber-700', dot: 'bg-amber-500' },
}

export default function PharmacistConsolePage() {
  const queryClient = useQueryClient()
  const unreadCount = useAlertUiStore((state) => state.unreadCount)
  const clearUnread = useAlertUiStore((state) => state.clearUnread)
  const filterSeverity = useAlertUiStore((state) => state.filterSeverity)
  const setFilterSeverity = useAlertUiStore((state) => state.setFilterSeverity)
  const { isConnected, pushMockAlert } = useStompAlerts()

  const { data: alerts = [] } = useQuery({
    queryKey: ['alerts'],
    queryFn: USE_MOCK
      ? () => MOCK_ALERTS
      : () => axiosClient.get('/api/alerts?status=OPEN').then((res) => res.data),
    staleTime: Infinity,
  })

  const filteredAlerts = useMemo(() => {
    if (filterSeverity === 'ALL') return alerts
    return alerts.filter((a) => a.severity === filterSeverity)
  }, [alerts, filterSeverity])

  const [overrideModal, setOverrideModal] = useState(null)

  const handleSimulateAlert = () => {
    const newAlert = {
      id: `alt-${Date.now()}`,
      patientId: 'pat-101',
      patientName: 'Aarav Sharma',
      type: 'DRUG_LAB',
      severity: 'HIGH',
      status: 'OPEN',
      message: 'Simulated live HIGH severity alert for Aarav Sharma.',
      createdAt: new Date().toISOString(),
    }
    pushMockAlert(newAlert)
  }

  const handleOverrideClick = (alert) => {
    setOverrideModal(alert)
  }

  const handleOverrideConfirm = async ({ reason, notes }) => {
    if (!overrideModal) return

    if (USE_MOCK) {
      queryClient.setQueryData(['alerts'], (old = []) =>
        old.filter((a) => a.id !== overrideModal.id)
      )
      queryClient.setQueryData(['audit'], (old = []) => [
        {
          id: `aud-${Date.now()}`,
          patientId: overrideModal.patientId,
          patientName: overrideModal.patientName,
          action: 'PRESCRIPTION_OVERRIDDEN',
          status: 'OVERRIDDEN',
          actor: 'R. Patel (PHARMACIST)',
          reason,
          notes,
          timestamp: new Date().toISOString(),
        },
        ...(old || []),
      ])
      clearUnread()
      setOverrideModal(null)
      return
    }

    try {
      await axiosClient.post(`/api/alerts/${overrideModal.id}/override`, {
        reason,
        notes,
      })
      queryClient.setQueryData(['alerts'], (old = []) =>
        old.filter((a) => a.id !== overrideModal.id)
      )
      queryClient.invalidateQueries({ queryKey: ['audit'] })
      clearUnread()
      setOverrideModal(null)
    } catch (err) {
      console.error('Override failed:', err)
      alert('Failed to submit override: ' + (err.message || 'Unknown error'))
    }
  }

  const handleOverrideCancel = () => {
    setOverrideModal(null)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">Pharmacist Console</h2>
          <p className="text-sm text-slate-500">
            Manage live drug-lab and drug-drug interaction alerts
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium border ${
            USE_MOCK
              ? 'bg-blue-50 border-blue-100 text-blue-700'
              : isConnected
              ? 'bg-emerald-50 border-emerald-100 text-emerald-700'
              : 'bg-red-50 border-red-100 text-red-700'
          }`}>
            <span className={`h-2 w-2 rounded-full animate-pulse ${USE_MOCK ? 'bg-blue-500' : isConnected ? 'bg-emerald-500' : 'bg-red-500'}`} />
            {USE_MOCK ? 'Live (Mock)' : isConnected ? 'Connected' : 'Disconnected'}
          </span>
          <span className="flex items-center gap-1 px-2 py-1 text-xs font-medium bg-slate-100 text-slate-600 rounded border border-slate-200">
            <Bell className="h-3 w-3" />
            {unreadCount} unread
          </span>
          <button
            onClick={clearUnread}
            className="px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-200 rounded transition-colors"
          >
            Clear Unread
          </button>
        </div>
      </div>

      <div className="flex items-center gap-2">
        {['ALL', 'HIGH', 'MODERATE'].map((sev) => (
          <button
            key={sev}
            onClick={() => setFilterSeverity(sev)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors ${
              filterSeverity === sev
                ? 'bg-blue-600 border-blue-600 text-white'
                : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {sev}
          </button>
        ))}
      </div>

      <button
        type="button"
        onClick={handleSimulateAlert}
        className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
      >
        <Clock className="h-4 w-4" />
        Simulate Live Alert
      </button>

      <div className="space-y-3">
        {filteredAlerts.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-200 p-8 text-center">
            <ShieldAlert className="h-10 w-10 text-slate-300 mx-auto mb-3" />
            <p className="text-sm text-slate-500">No open alerts</p>
          </div>
        ) : (
          filteredAlerts.map((alert) => {
            const config = SEVERITY_CONFIG[alert.severity] || SEVERITY_CONFIG.MODERATE
            return (
              <div
                key={alert.id}
                className={`bg-white rounded-xl border p-4 shadow-sm transition-all ${
                  alert.severity === 'HIGH' ? 'border-red-200' : 'border-amber-200'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className={`flex-shrink-0 h-2 w-2 rounded-full mt-1.5 ${config.dot}`} />
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">
                        {alert.type}
                      </span>
                      <span className={`px-2 py-0.5 rounded text-xs font-bold ${config.color}`}>
                        {config.label}
                      </span>
                    </div>
                    <h4 className="font-medium text-sm text-slate-900">
                      {alert.patientName}
                    </h4>
                    <p className="text-sm text-slate-600 mt-1">{alert.message}</p>
                    <p className="text-xs text-slate-400 mt-2">
                      {new Date(alert.createdAt).toLocaleString()}
                    </p>
                  </div>
                  <button
                    onClick={() => handleOverrideClick(alert)}
                    className="flex-shrink-0 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 rounded transition-colors border border-transparent hover:border-slate-200"
                  >
                    Override with Reason
                  </button>
                </div>
              </div>
            )
          })
        )}
      </div>

      <OverrideModal
        alert={overrideModal}
        isOpen={!!overrideModal}
        onConfirm={handleOverrideConfirm}
        onCancel={handleOverrideCancel}
      />
    </div>
  )
}