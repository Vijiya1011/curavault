import { useState, useEffect, useRef } from 'react'
import { MOCK_PATIENTS } from '../api/mockData'
import axiosClient, { USE_MOCK } from '../api/axiosClient'
import { Stethoscope, Microscope, Activity, AlertCircle, CheckCircle2, Clock, AlertTriangle } from 'lucide-react'
import { ClipboardList } from 'lucide-react'

const STATUS_CONFIG = {
  PENDING_CHECK: { label: 'PENDING_CHECK', color: 'bg-amber-50 border-amber-200 text-amber-700', icon: Clock },
  BLOCKED: { label: 'BLOCKED', color: 'bg-red-50 border-red-200 text-red-700', icon: AlertCircle },
  CLEARED: { label: 'CLEARED', color: 'bg-emerald-50 border-emerald-200 text-emerald-700', icon: CheckCircle2 },
  OVERRIDDEN: { label: 'OVERRIDDEN', color: 'bg-blue-50 border-blue-200 text-blue-700', icon: AlertTriangle },
  FAILED: { label: 'FAILED', color: 'bg-red-50 border-red-200 text-red-700', icon: AlertCircle },
}

export default function DoctorPortalPage() {
  const [selectedPatient, setSelectedPatient] = useState(MOCK_PATIENTS[0])
  const [drug, setDrug] = useState('')
  const [status, setStatus] = useState(null)
  const [error, setError] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [prescriptionId, setPrescriptionId] = useState(null)
  const pollIntervalRef = useRef(null)

  const handleSubmit = async (e) => {
    e.preventDefault()
    await submitPrescription()
  }

  const handleRetry = async () => {
    if (submitting) return
    if (!drug.trim()) return
    setError(null)
    await submitPrescription()
  }

  const submitPrescription = async () => {
    setError(null)
    setSubmitting(true)

    // Clear any existing poll interval
    if (pollIntervalRef.current) {
      clearInterval(pollIntervalRef.current)
      pollIntervalRef.current = null
    }
    setPrescriptionId(null)

    try {
      if (USE_MOCK) {
        setStatus('PENDING_CHECK')

        const isBlocked =
          selectedPatient.id === 'pat-101' &&
          (drug.toLowerCase().includes('ibuprofen') ||
            selectedPatient.recentLabs.some(
              (lab) => lab.name.toLowerCase().includes('potassium') && lab.status === 'HIGH'
            ))

        setTimeout(() => {
          setStatus(isBlocked ? 'BLOCKED' : 'CLEARED')
          setSubmitting(false)
        }, 800)
        return
      }

      // Real backend pipeline: POST /api/prescriptions
      setStatus('PENDING_CHECK')
      const response = await axiosClient.post('/api/prescriptions', {
        patientId: selectedPatient.id,
        drugName: drug.trim(),
      })
      const returnedId = response.data.id
      setPrescriptionId(returnedId)
      setStatus(response.data.status || 'PENDING_CHECK')
    } catch (err) {
      const serverStatus = err.response?.data?.status
      if (serverStatus === 'FAILED') {
        setStatus('FAILED')
        setError(err.response?.data?.reason || 'Prescription could not be submitted. The clinical check service is temporarily unavailable.')
      } else {
        setError(err.response?.data?.message || err.message || 'Failed to submit prescription')
        setStatus(null)
      }
    } finally {
      setSubmitting(false)
    }
  }

  // Poll GET /api/prescriptions/{id} until status leaves PENDING_CHECK or BLOCKED
  useEffect(() => {
    if (!prescriptionId || (status !== 'PENDING_CHECK' && status !== 'BLOCKED')) return

    const intervalMs = status === 'BLOCKED' ? 2000 : 1000
    let attempts = 0
    const maxAttempts = 15 // only PENDING_CHECK times out (~15s)

    pollIntervalRef.current = setInterval(async () => {
      attempts += 1
      try {
        const res = await axiosClient.get(`/api/prescriptions/${prescriptionId}`)
        const newStatus = res.data.status
        // Always reflect a status change live (e.g. PENDING_CHECK -> BLOCKED)
        if (newStatus && newStatus !== status) {
          setStatus(newStatus)
        }
        // Stop polling only on terminal statuses; keep polling every 2s while BLOCKED
        if (newStatus === 'CLEARED' || newStatus === 'OVERRIDDEN' || newStatus === 'FAILED') {
          if (pollIntervalRef.current) {
            clearInterval(pollIntervalRef.current)
            pollIntervalRef.current = null
          }
        } else if (status === 'PENDING_CHECK' && attempts >= maxAttempts) {
          // Timeout only if stuck on PENDING_CHECK
          if (pollIntervalRef.current) {
            clearInterval(pollIntervalRef.current)
            pollIntervalRef.current = null
          }
          setError('Prescription check is taking longer than expected. Click Retry to resubmit.')
        }
      } catch (err) {
        console.error('Polling failed:', err)
        if (status === 'PENDING_CHECK' && attempts >= maxAttempts) {
          if (pollIntervalRef.current) {
            clearInterval(pollIntervalRef.current)
            pollIntervalRef.current = null
          }
          setError('Unable to reach the prescription service. Please check your connection and click Retry.')
        }
      }
    }, intervalMs)

    return () => {
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current)
        pollIntervalRef.current = null
      }
    }
  }, [prescriptionId, status])

  const StatusIcon = status ? (STATUS_CONFIG[status]?.icon || null) : null

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">Doctor Portal</h2>
          <p className="text-sm text-slate-500">
            Review patients, active medications, labs, and draft prescriptions
          </p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1 bg-slate-100 rounded-lg text-xs font-medium text-slate-600">
          <Activity className="h-3 w-3 mr-1" />
          Live
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-3 space-y-4">
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
            <h3 className="text-sm font-semibold text-slate-900 mb-4 flex items-center gap-2">
              <Stethoscope className="h-4 w-4 text-blue-500" />
              Patients
            </h3>
            <div className="space-y-2">
              {MOCK_PATIENTS.map((patient) => {
                const hasHighLab = patient.recentLabs.some((l) => l.status === 'HIGH')
                return (
                  <button
                    key={patient.id}
                    onClick={() => setSelectedPatient(patient)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-all border ${
                      selectedPatient.id === patient.id
                        ? 'bg-blue-50 border-blue-200 text-blue-700 shadow-sm'
                        : 'border-transparent hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <div className="flex-1">
                      <div className="font-medium text-sm">{patient.name}</div>
                      <div className="text-xs text-slate-500">
                        {patient.age} • {patient.gender}
                      </div>
                    </div>
                    {hasHighLab && (
                      <span className="h-5 w-5 bg-red-100 rounded-full flex items-center justify-center">
                        <AlertCircle className="h-2.5 w-2.5 text-red-600" />
                      </span>
                    )}
                  </button>
                )
              })
            }
            </div>
          </div>
        </div>

        <div className="lg:col-span-9 grid grid-cols-1 gap-6">
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
            <h3 className="text-sm font-semibold text-slate-900 mb-4 flex items-center gap-2">
              <Microscope className="h-4 w-4 text-blue-500" />
              {selectedPatient.name}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Active Medications
                </h4>
                <div className="space-y-3">
                  {selectedPatient.activeMeds.map((med) => (
                    <div
                      key={med.name}
                      className="flex items-center gap-3 bg-slate-50 p-3 rounded-lg border border-slate-100"
                    >
                      <div className="flex items-center justify-center w-6 h-6 rounded-full bg-blue-50 text-blue-600 text-xs font-bold">
                        {med.name.charAt(0)}
                      </div>
                      <div>
                        <div className="font-medium text-sm">{med.name}</div>
                        <div className="text-xs text-slate-500">{med.dosage}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="space-y-4">
                <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Recent Labs
                </h4>
                <div className="space-y-3">
                  {selectedPatient.recentLabs.map((lab) => {
                    const statusVariant =
                      lab.status === 'HIGH'
                        ? 'bg-red-50 border-red-200 text-red-700'
                        : 'bg-emerald-50 border-emerald-200 text-emerald-700'
                    return (
                      <div
                        key={lab.name}
                        className="flex items-center justify-between bg-white p-3 rounded-lg border border-slate-100"
                      >
                        <div>
                          <div className="font-medium text-sm">{lab.name}</div>
                          <div className="text-xs text-slate-500">{lab.unit}</div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className={`text-xs font-medium px-2 py-1 rounded ${statusVariant}`}>
                            {lab.value}
                          </span>
                          <span className={`text-xs font-medium px-2 py-1 rounded ${statusVariant}`}>
                            {lab.status}
                          </span>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
            <h3 className="text-sm font-semibold text-slate-900 mb-4 flex items-center gap-2">
              <ClipboardList className="h-4 w-4 text-blue-500" />
              Draft Prescription
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-500 uppercase tracking-wider mb-2">
                  Drug name
                </label>
                <input
                  type="text"
                  value={drug}
                  onChange={(e) => setDrug(e.target.value)}
                  required
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white transition-all"
                  placeholder="e.g. Ibuprofen 400mg"
                />
              </div>
              <button
                type="submit"
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={!drug.trim() || submitting}
              >
                <Clock className="h-4 w-4" />
                {submitting ? 'Submitting...' : 'Run Interaction Check'}
              </button>
            </form>

            {status && (
              <div
                className={`mt-4 px-4 py-3 rounded-lg border flex items-center gap-3 text-sm font-medium ${STATUS_CONFIG[status]?.color || 'bg-slate-100 border-slate-200 text-slate-700'}`}
              >
                <StatusIcon className="h-4 w-4" />
                Prescription {STATUS_CONFIG[status]?.label || status}
              </div>
            )}

            {error && (
              <div className="mt-4 px-4 py-3 rounded-lg border border-red-200 bg-red-50 text-red-700 text-sm font-medium flex items-center gap-3">
                {error}
                <button
                  onClick={handleRetry}
                  disabled={submitting}
                  className="ml-3 px-3 py-1 text-xs font-semibold bg-red-700 text-white rounded hover:bg-red-800 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Retry
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}