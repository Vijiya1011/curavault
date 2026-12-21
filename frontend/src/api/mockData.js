export const MOCK_PATIENTS = [
  {
    id: 'pat-101',
    name: 'Aarav Sharma',
    age: 62,
    gender: 'Male',
    activeMeds: [
      { name: 'Lisinopril', dosage: '10mg daily' },
      { name: 'Warfarin', dosage: '5mg daily' },
    ],
    recentLabs: [
      { name: 'Potassium', value: '5.8', unit: 'mmol/L', status: 'HIGH' },
      { name: 'Creatinine', value: '1.9', unit: 'mg/dL', status: 'HIGH' },
    ],
  },
  {
    id: 'pat-102',
    name: 'Priya Nair',
    age: 48,
    gender: 'Female',
    activeMeds: [
      { name: 'Metformin', dosage: '500mg twice daily' },
    ],
    recentLabs: [
      { name: 'HbA1c', value: '6.4', unit: '%', status: 'NORMAL' },
      { name: 'Glucose', value: '110', unit: 'mg/dL', status: 'NORMAL' },
    ],
  },
]

export const MOCK_ALERTS = [
  {
    id: 'alt-001',
    patientId: 'pat-101',
    patientName: 'Aarav Sharma',
    type: 'DRUG_LAB',
    severity: 'HIGH',
    status: 'OPEN',
    message: 'Lisinopril may increase Potassium (current 5.8 mmol/L - HIGH). Monitor for hyperkalemia.',
    createdAt: '2026-12-20T10:15:00Z',
  },
  {
    id: 'alt-002',
    patientId: 'pat-101',
    patientName: 'Aarav Sharma',
    type: 'DRUG_DRUG',
    severity: 'HIGH',
    status: 'OPEN',
    message: 'Warfarin + Ibuprofen interaction increases bleeding risk. Avoid concurrent use.',
    createdAt: '2026-12-20T09:45:00Z',
  },
]

export const MOCK_AUDIT_LOG = [
  {
    id: 'aud-001',
    patientId: 'pat-101',
    patientName: 'Aarav Sharma',
    action: 'PRESCRIPTION_OVERRIDDEN',
    status: 'OVERRIDDEN',
    actor: 'Dr. Smith (DOCTOR)',
    reason: 'Clinical judgment - patient monitored closely',
    timestamp: '2026-12-19T14:30:00Z',
  },
  {
    id: 'aud-002',
    patientId: 'pat-102',
    patientName: 'Priya Nair',
    action: 'ALERT_CLEARED',
    status: 'CLEARED',
    actor: 'R. Patel (PHARMACIST)',
    reason: 'Lab values reviewed - within acceptable range',
    timestamp: '2026-12-18T11:20:00Z',
  },
]