import { Link } from 'react-router-dom'
import { MOCK_AUDIT_LOG } from '../api/mockData'
import { CheckCircle2, XCircle, Clock } from 'lucide-react'
import axiosClient, { USE_MOCK } from '../api/axiosClient'
import { useState, useEffect } from 'react'

const STATUS_CONFIG = {
  OVERRIDDEN: { label: 'OVERRIDDEN', color: 'bg-red-50 border-red-200 text-red-700', icon: XCircle },
  CLEARED: { label: 'CLEARED', color: 'bg-emerald-50 border-emerald-200 text-emerald-700', icon: CheckCircle2 },
  BLOCKED: { label: 'BLOCKED', color: 'bg-amber-50 border-amber-200 text-amber-700', icon: Clock },
}

export default function AuditLogPage() {
  const [entries, setEntries] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (USE_MOCK) {
      setEntries(MOCK_AUDIT_LOG)
      setLoading(false)
      return
    }

    axiosClient
      .get('/api/audit')
      .then((res) => {
        setEntries(res.data || [])
        setLoading(false)
      })
      .catch((err) => {
        console.error('Failed to load audit log:', err)
        setEntries([])
        setLoading(false)
      })
  }, [])

  const displayEntries = USE_MOCK ? MOCK_AUDIT_LOG : entries

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">Audit Log</h2>
            <p className="text-sm text-slate-500">
              Historical record of prescription overrides and alert clearances
            </p>
          </div>
          <Link
            to="/login"
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-blue-600 hover:bg-blue-50 rounded-lg border border-blue-100 transition-colors"
          >
            <Clock className="h-4 w-4" /> Back to Login
          </Link>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-8 text-center">
          <p className="text-sm text-slate-500">Loading audit log...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">Audit Log</h2>
          <p className="text-sm text-slate-500">
            Historical record of prescription overrides and alert clearances
          </p>
        </div>
        <Link
          to="/login"
          className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-blue-600 hover:bg-blue-50 rounded-lg border border-blue-100 transition-colors"
        >
          <Clock className="h-4 w-4" /> Back to Login
        </Link>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="px-6 py-3 text-xs font-medium text-slate-500 uppercase tracking-wider">
                  ID
                </th>
                <th className="px-6 py-3 text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Patient
                </th>
                <th className="px-6 py-3 text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Action
                </th>
                <th className="px-6 py-3 text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Actor
                </th>
                <th className="px-6 py-3 text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Reason
                </th>
                <th className="px-6 py-3 text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Timestamp
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {displayEntries.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-8 text-center">
                    <p className="text-sm text-slate-500">No audit entries found.</p>
                  </td>
                </tr>
              ) : (
                displayEntries.map((entry) => {
                  const config = STATUS_CONFIG[entry.status] || { label: entry.status, color: 'bg-slate-50 text-slate-600', icon: Clock }
                  const Icon = config.icon
                  return (
                    <tr key={entry.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4 text-sm font-medium text-slate-900">
                        {entry.id}
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-900">
                        {entry.patientName}
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-600">{entry.action}</td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold border ${config.color}`}>
                          <Icon className="h-3 w-3" />
                          {config.label}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-600">{entry.actor}</td>
                      <td className="px-6 py-4 text-sm text-slate-700">{entry.reason}</td>
                      <td className="px-6 py-4 text-sm font-mono text-slate-500">
                        {new Date(entry.timestamp).toLocaleString()}
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}