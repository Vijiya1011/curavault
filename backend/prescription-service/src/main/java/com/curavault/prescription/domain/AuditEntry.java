package com.curavault.prescription.domain;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "audit_entries")
public class AuditEntry {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "audit_id", nullable = false, unique = true)
    private String auditId;

    @Column(name = "patient_id", nullable = false)
    private String patientId;

    @Column(name = "patient_name", nullable = false)
    private String patientName;

    @Column(nullable = false)
    private String action;

    @Column(nullable = false)
    private String status;

    @Column(nullable = false)
    private String actor;

    @Column(length = 2000)
    private String reason;

    @Column(nullable = false)
    private Instant timestamp;

    protected AuditEntry() {
    }

    public AuditEntry(String auditId, String patientId, String patientName, String action,
                      String status, String actor, String reason, Instant timestamp) {
        this.auditId = auditId;
        this.patientId = patientId;
        this.patientName = patientName;
        this.action = action;
        this.status = status;
        this.actor = actor;
        this.reason = reason;
        this.timestamp = timestamp;
    }

    public Long getId() { return id; }
    public String getAuditId() { return auditId; }
    public String getPatientId() { return patientId; }
    public String getPatientName() { return patientName; }
    public String getAction() { return action; }
    public String getStatus() { return status; }
    public String getActor() { return actor; }
    public String getReason() { return reason; }
    public Instant getTimestamp() { return timestamp; }

    public void setId(Long id) { this.id = id; }
    public void setAuditId(String auditId) { this.auditId = auditId; }
    public void setPatientId(String patientId) { this.patientId = patientId; }
    public void setPatientName(String patientName) { this.patientName = patientName; }
    public void setAction(String action) { this.action = action; }
    public void setStatus(String status) { this.status = status; }
    public void setActor(String actor) { this.actor = actor; }
    public void setReason(String reason) { this.reason = reason; }
    public void setTimestamp(Instant timestamp) { this.timestamp = timestamp; }
}