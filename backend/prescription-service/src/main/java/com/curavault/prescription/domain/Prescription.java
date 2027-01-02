package com.curavault.prescription.domain;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "prescriptions")
public class Prescription {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "prescription_id", nullable = false, unique = true)
    private String prescriptionId;

    @Column(nullable = false)
    private String patientId;

    @Column(nullable = false)
    private String drugName;

    @Column(nullable = false)
    private String status;

    @Column(length = 2000)
    private String reason;

    @Column(nullable = false)
    private Instant timestamp;

    protected Prescription() {
    }

    public Prescription(String prescriptionId, String patientId, String drugName,
                        String status, String reason, Instant timestamp) {
        this.prescriptionId = prescriptionId;
        this.patientId = patientId;
        this.drugName = drugName;
        this.status = status;
        this.reason = reason;
        this.timestamp = timestamp;
    }

    public Long getId() { return id; }
    public String getPrescriptionId() { return prescriptionId; }
    public String getPatientId() { return patientId; }
    public String getDrugName() { return drugName; }
    public String getStatus() { return status; }
    public String getReason() { return reason; }
    public Instant getTimestamp() { return timestamp; }

    public void setId(Long id) { this.id = id; }
    public void setPrescriptionId(String prescriptionId) { this.prescriptionId = prescriptionId; }
    public void setPatientId(String patientId) { this.patientId = patientId; }
    public void setDrugName(String drugName) { this.drugName = drugName; }
    public void setStatus(String status) { this.status = status; }
    public void setReason(String reason) { this.reason = reason; }
    public void setTimestamp(Instant timestamp) { this.timestamp = timestamp; }
}