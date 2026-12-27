import { useState } from 'react'
import { X, AlertTriangle, ClipboardList } from 'lucide-react'

const REASON_OPTIONS = [
  { value: '', label: 'Select a reason...' },
  {
    value: 'clinical-benefit',
    label: 'Clinical benefit outweighs risk',
  },
  {
    value: 'monitored',
    label: 'Patient already monitored / labs rechecked',
  },
  {
    value: 'short-term',
    label: 'Short-term therapy approved by prescriber',
  },
  { value: 'other', label: 'Other' },
]

export default function OverrideModal({ alert, isOpen, onConfirm, onCancel }) {
  const [reason, setReason] = useState('')
  const [notes, setNotes] = useState('')

  if (!isOpen) return null

  const isDisabled = reason === ''

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="override-modal-title"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
        onClick={onCancel}
      />
      {/* Panel */}
      <div className="relative w-full max-w-md p-6">
        <div className="bg-white rounded-xl border border-slate-200 shadow-xl overflow-hidden">
          <div className="bg-slate-50 px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 id="override-modal-title" className="text-lg font-semibold text-slate-900 flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-500" />
              Override Alert
            </h2>
            <button
              onClick={onCancel}
              className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded transition-colors"
              aria-label="Close"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="p-6">
            <div className="flex items-start gap-4">
              <ClipboardList className="h-8 w-8 text-blue-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-slate-900">
                  {alert.patientName}
                </p>
                <p className="text-xs text-slate-500">{alert.type}</p>
              </div>
            </div>

            <div className="mt-4">
              <div className="flex items-center gap-3 mb-2">
                <span className="px-2.5 py-1 rounded-full text-xs font-semibold border {alert.severity === 'HIGH' ? 'bg-red-100 border-red-200 text-red-700' : 'bg-amber-100 border-amber-200 text-amber-700'}">
                  {alert.severity}
                </span>
              </div>
              <p className="text-sm text-slate-700 mb-4">{alert.message}</p>

              <label className="block text-xs font-medium text-slate-600 mb-2">
                Reason for override
              </label>
              <select
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white transition-all"
              >
                {REASON_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>

              <label className="mt-4 block text-xs font-medium text-slate-600 mb-2">
                Additional notes (optional)
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white transition-all placeholder:text-slate-400"
                placeholder="Add any additional context..."
              />
            </div>
          </div>

          <div className="bg-slate-50 px-6 py-4 border-t border-slate-100 flex justify-end gap-3">
            <button
              onClick={onCancel}
              className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-200 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={() => onConfirm({ reason, notes })}
              disabled={isDisabled}
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                isDisabled
                  ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                  : 'bg-blue-600 text-white hover:bg-blue-700'
              }`}
            >
              Confirm Override
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}