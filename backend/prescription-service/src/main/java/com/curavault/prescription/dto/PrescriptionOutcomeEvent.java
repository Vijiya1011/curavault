package com.curavault.prescription.dto;

public record PrescriptionOutcomeEvent(
        String severity,
        String reason,
        String patientId,
        String drugName,
        String conflictType,
        String timestamp,
        String status
) {}