package com.curavault.prescription.controller;

import com.curavault.prescription.domain.Alert;
import com.curavault.prescription.domain.AuditEntry;
import com.curavault.prescription.domain.Prescription;
import com.curavault.prescription.dto.AlertDto;
import com.curavault.prescription.dto.AuditEntryDto;
import com.curavault.prescription.dto.OverrideRequest;
import com.curavault.prescription.repository.AlertRepository;
import com.curavault.prescription.repository.AuditEntryRepository;
import com.curavault.prescription.repository.PrescriptionRepository;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/alerts")
public class AlertController {

    private final AlertRepository alertRepository;
    private final AuditEntryRepository auditEntryRepository;
    private final PrescriptionRepository prescriptionRepository;

    public AlertController(AlertRepository alertRepository,
                           AuditEntryRepository auditEntryRepository,
                           PrescriptionRepository prescriptionRepository) {
        this.alertRepository = alertRepository;
        this.auditEntryRepository = auditEntryRepository;
        this.prescriptionRepository = prescriptionRepository;
    }

    @GetMapping
    public List<AlertDto> getAlerts(@RequestParam(required = false) String status) {
        if ("OPEN".equals(status)) {
            return alertRepository.findByStatusOrderByCreatedAtDesc("OPEN").stream()
                    .map(alert -> new AlertDto(
                            alert.getAlertId(),
                            alert.getPatientId(),
                            alert.getPatientName(),
                            alert.getType(),
                            alert.getSeverity(),
                            alert.getStatus(),
                            alert.getMessage(),
                            alert.getCreatedAt().toString()
                    ))
                    .collect(Collectors.toList());
        }
        return List.of();
    }

    @PostMapping("/{id}/override")
    public AuditEntryDto overrideAlert(@PathVariable String id, @RequestBody OverrideRequest request) {
        // Mark the overridden alert as OVERRIDDEN so it no longer appears in OPEN.
        // The path variable `id` is the alertId (e.g. "alert-<uuid>"), not the Long PK.
        Optional<Alert> alertOpt = alertRepository.findByAlertId(id);
        alertOpt.ifPresent(alert -> {
            alert.setStatus("OVERRIDDEN");
            alertRepository.save(alert);
        });

        AuditEntry entry = auditEntryRepository.save(new AuditEntry(
                "aud-" + UUID.randomUUID(),
                alertOpt.map(Alert::getPatientId).orElse("pat-101"),
                alertOpt.map(Alert::getPatientName).orElse("Aarav Sharma"),
                "PRESCRIPTION_OVERRIDDEN",
                "OVERRIDDEN",
                "R. Patel (PHARMACIST)",
                request.reason() + (request.notes() != null && !request.notes().isBlank()
                        ? " | Notes: " + request.notes() : ""),
                Instant.now()
        ));

        // Also update the latest BLOCKED prescription for this patient to OVERRIDDEN
        alertOpt.ifPresent(a -> prescriptionRepository.findTop1ByPatientIdAndStatusOrderByTimestampDesc(
                a.getPatientId(), "BLOCKED")
                .ifPresent(prescription -> {
                    prescription.setStatus("OVERRIDDEN");
                    prescription.setReason("Overridden by pharmacist: " +
                            (request.reason() != null ? request.reason() : ""));
                    prescriptionRepository.save(prescription);
                }));

        return new AuditEntryDto(
                entry.getAuditId(),
                entry.getPatientId(),
                entry.getPatientName(),
                entry.getAction(),
                entry.getStatus(),
                entry.getActor(),
                entry.getReason(),
                entry.getTimestamp().toString()
        );
    }
}