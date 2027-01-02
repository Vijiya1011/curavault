package com.curavault.prescription.service;

import com.curavault.prescription.domain.Alert;
import com.curavault.prescription.domain.Prescription;
import com.curavault.prescription.repository.AlertRepository;
import com.curavault.prescription.repository.PrescriptionRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.Map;
import java.util.UUID;

@Service
public class PrescriptionBlockedClearedConsumer {

    private static final String GROUP_ID = "prescription-service-group";

    private final PrescriptionRepository prescriptionRepository;
    private final AlertRepository alertRepository;
    private final ObjectMapper objectMapper;

    public PrescriptionBlockedClearedConsumer(PrescriptionRepository prescriptionRepository,
                                              AlertRepository alertRepository,
                                              ObjectMapper objectMapper) {
        this.prescriptionRepository = prescriptionRepository;
        this.alertRepository = alertRepository;
        this.objectMapper = objectMapper;
    }

    @KafkaListener(topics = "prescription.blocked", groupId = GROUP_ID)
    public void handleBlocked(String message) {
        try {
            @SuppressWarnings("unchecked")
            Map<String, Object> event = objectMapper.readValue(message, Map.class);

            String patientId = (String) event.get("patientId");
            String patientName = patientNameFor(patientId);
            String drugName = (String) event.get("drugName");
            String severity = (String) event.get("severity");
            String reason = (String) event.get("reason");
            String conflictType = (String) event.get("conflictType");
            String status = (String) event.get("status");
            String timestampStr = (String) event.get("timestamp");

            // Save OPEN alert
            Alert alert = new Alert(
                    "alt-" + UUID.randomUUID(),
                    patientId,
                    patientName,
                    "DRUG_LAB".equals(conflictType) ? "DRUG_LAB" : "DRUG_DRUG",
                    severity,
                    "OPEN",
                    reason,
                    Instant.parse(timestampStr)
            );
            alertRepository.save(alert);

            // Update the most recent PENDING_CHECK prescription for this patient+drug to BLOCKED
            prescriptionRepository.findByPatientIdAndDrugNameAndStatusOrderByTimestampDesc(
                    patientId, drugName, "PENDING_CHECK")
                    .stream()
                    .findFirst()
                    .ifPresent(prescription -> {
                        prescription.setStatus("BLOCKED");
                        prescription.setReason(reason);
                        prescriptionRepository.save(prescription);
                    });
        } catch (Exception e) {
            throw new RuntimeException("Failed to process prescription.blocked event", e);
        }
    }

    @KafkaListener(topics = "prescription.cleared", groupId = GROUP_ID)
    public void handleCleared(String message) {
        try {
            @SuppressWarnings("unchecked")
            Map<String, Object> event = objectMapper.readValue(message, Map.class);

            String patientId = (String) event.get("patientId");
            String drugName = (String) event.get("drugName");

            // Update the most recent PENDING_CHECK prescription for this patient+drug to CLEARED
            prescriptionRepository.findByPatientIdAndDrugNameAndStatusOrderByTimestampDesc(
                    patientId, drugName, "PENDING_CHECK")
                    .stream()
                    .findFirst()
                    .ifPresent(prescription -> {
                        prescription.setStatus("CLEARED");
                        prescriptionRepository.save(prescription);
                    });
        } catch (Exception e) {
            throw new RuntimeException("Failed to process prescription.cleared event", e);
        }
    }

    private String patientNameFor(String patientId) {
        return switch (patientId) {
            case "pat-101" -> "Aarav Sharma";
            case "pat-102" -> "Priya Nair";
            default -> "Unknown Patient";
        };
    }
}