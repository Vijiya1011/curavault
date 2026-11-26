# CuraVault

**CuraVault** is a real-time clinical safety middleware designed to catch dangerous medication conflicts before a pharmacist hands over a prescription.

### Why I Built This
When a patient sees multiple specialists—say, a cardiologist for blood pressure and an orthopedist for joint pain—each doctor often prescribes independently without a complete picture of the patient's active medications or latest lab work. Most retail pharmacy systems catch these overlaps too late, or rely on manual review.

CuraVault sits as an asynchronous middleware layer between clinics and pharmacies. The moment a doctor drafts a prescription, an event stream checks it against the patient's active medication timeline and recent lab values (such as renal or potassium levels), flagging high-risk **Drug-Drug** and **Drug-Lab** interactions in real time.

---

### How It Works
```text
[Doctor Portal (React)]
        │  1. Drafts prescription (POST /api/prescriptions)
        ▼
[API Gateway] ──► [Prescription Service] ──► MySQL (Patient Timeline & Labs)
                           │
                           │  2. Publishes `prescription.drafted` (keyed by patientId)
                           ▼
                    [Apache Kafka]
                           │
                           ▼
             [Clinical Interceptor Engine] ◄──► Redis (Cached Interaction Rules)
                │                    │
     (No Conflict)               (Conflict Found)
                │                    │
                ▼                    ▼
     `prescription.cleared`   `prescription.blocked`
                                     │
                                     ▼
                          [Notification Service]
                                     │  3. Pushes instant alert via WebSocket (STOMP)
                                     ▼
                       [Pharmacist Console (React)]