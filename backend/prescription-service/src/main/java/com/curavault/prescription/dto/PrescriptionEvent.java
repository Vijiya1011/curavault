package com.curavault.prescription.dto;

public record PrescriptionEvent(
        String patientId,
        String drugName,
        String status,
        String timestamp
) {}