# CuraVault

**CuraVault** is a real-time clinical safety middleware designed to catch dangerous medication conflicts before a pharmacist hands over a prescription.

### Why I Built This
When a patient sees multiple specialists—say, a cardiologist for blood pressure and an orthopedist for joint pain—each doctor often prescribes independently without a complete picture of the patient's active medications or latest lab work. Most retail pharmacy systems catch these overlaps too late, or rely on manual review.

CuraVault sits as an asynchronous middleware layer between clinics and pharmacies. The moment a doctor drafts a prescription, an event stream checks it against the patient's active medication timeline and recent lab values (such as renal or potassium levels), flagging high-risk **Drug-Drug** and **Drug-Lab** interactions in real time.

---

## Architecture Flow
```
text
┌──────────────────────────────────────────────────────────────────────────────┐
│                         CURAVAULT SYSTEM ARCHITECTURE                        │
└──────────────────────────────────────────────────────────────────────────────┘

  ┌──────────────────┐     1. POST /api/prescriptions     ┌─────────────────┐
  │ Doctor Portal    │ ──────────────────────────────────► │                 │
  │ (React :5173)    │                                     │ Prescription    │
  └──────────────────┘                                     │ Service (:8080) │
                                                           │                 │
                                                           └───────┬─────────┘
                                                                   │ 2. publish
                                                                   v prescription.drafted
                                                        ┌─────────────────────┐
                                                        │   Apache Kafka      │
                                                        │   (:9092)           │
                                                        └───────────┬─────────┘
                                                                    │ 3. consume
                                                      ┌────────────▼────────────┐
                                                      │ Clinical Interceptor   │
                                                      │ Engine (:8081)         │
                                                      │  <--> Redis (:6379)    │
                                                      │     (cached rules)     │
                                                      └───────────┬────────────┘
                                                                  │ conflict?
                                              ┌───────────────────┴───────────────────┐
                                              v                                         v
                                     prescription.cleared                     prescription.blocked
                                              │                                         │
                                              │                                         v
                                              │                               ┌─────────────────┐
                                              │                               │ Notification    │
                                              │                               │ Service (:8082) │
                                              │                               │                 │
                                              │                               └───────┬─────────┘
                                              │                                         │ 4. STOMP alert
                                              │                                         v ws://localhost:8082/ws
                                              │                               ┌─────────────────┐
                                              │                               │ Pharmacist      │
                                              └──────────────────────────────►│ Console (:5173) │
                                                  (via React polling / WS)      │                 │
                                                                              └─────────────────┘

Event topics:
  prescription.drafted   produced by prescription-service, consumed by clinical-interceptor
  prescription.cleared   produced by clinical-interceptor (no conflict)
  prescription.blocked   produced by clinical-interceptor (conflict), consumed by notification-service
```
## Prerequisites

- **Docker Desktop** (running) — for Kafka, PostgreSQL, Redis
- **JDK 17+** — for Spring Boot backend services
- **Maven Wrapper** (`.\mvnw.cmd`) — included in each backend service
- **Node.js 18+** + **npm** — for the React frontend
- Ports: `5432` (Postgres), `6379` (Redis), `9092` (Kafka), `8080` (prescription-service), `8081` (clinical-interceptor), `8082` (notification-service), `5173` (frontend)

---
## Local Startup (Windows)
### 1. Start infrastructure (Kafka, Postgres, Redis)

```powershell
cd C:\Projects\curavault
docker compose up -d
```

Wait for all containers to be healthy:

```powershell
docker compose ps
```

### 2. Start the three Spring Boot backend services

Open **three separate PowerShell terminals** and run:

**Terminal 1 — Prescription Service (port 8080):**

```powershell
cd C:\Projects\curavault\backend\prescription-service
.\mvnw.cmd spring-boot:run
```

**Terminal 2 — Clinical Interceptor Service (port 8081):**

```powershell
cd C:\Projects\curavault\backend\clinical-interceptor
.\mvnw.cmd spring-boot:run
```

**Terminal 3 — Notification Service (port 8082):**

```powershell
cd C:\Projects\curavault\backend\nnotification-service
.\mvnw.cmd spring-boot:run
```

### 3. Start the React frontend (port 5173)

```powershell
cd C:\Projects\curavault\frontend
npm install        # first time only
npm run dev
```

The app will be available at `http://localhost:5173`.

### 4. Verify

- REST API: `http://localhost:8080/api/prescriptions` (POST)
- Alerts: `http://localhost:8080/api/alerts?status=OPEN` (GET)
- WebSocket/STOMP: `ws://localhost:8082/ws` (native STOMP, no SockJS)
- Frontend: `http://localhost:5173`