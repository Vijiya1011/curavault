package com.curavault.prescription.dto;

public record PrescriptionResponse(
        String id,
        String patientId,
        String drugName,
        String status,
        String reason
) {}