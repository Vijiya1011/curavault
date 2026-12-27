package com.curavault.prescription.dto;

public record AlertDto(
        String id,
        String patientId,
        String patientName,
        String type,
        String severity,
        String status,
        String message,
        String createdAt
) {}