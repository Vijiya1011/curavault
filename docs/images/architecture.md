# CuraVault — System Architecture & Reliability Decisions

## 1. Event-Driven Interception (Apache Kafka)
Prescription drafting and clinical conflict evaluation are decoupled so the doctor's UI receives an immediate `DRAFTED` response while the Interceptor Engine asynchronously evaluates active medication overlaps and recent lab thresholds. Kafka topics are partitioned by `patientId` to guarantee strict chronological processing per patient.

## 2. Production Reliability Patterns
* **Idempotency Keys:** Every prescription submission carries a unique `idempotencyKey` to prevent duplicate Kafka event processing on network retries.
* **Optimistic Locking (`@Version`):** Prevents concurrent state corruption if a pharmacist attempts to dispense or override while a prescription is being updated.
* **Dead Letter Queue (DLQ):** Malformed payloads or unparseable lab values are routed to `prescription.dlq` rather than blocking consumer partitions.
* **Redis Rule Caching:** Static Drug-Drug and Drug-Lab interaction rules are cached in Redis at startup for sub-millisecond evaluation.