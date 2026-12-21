package com.curavault.prescription.dto;

public record AuditEntryDto(
        String id,
        String patientId,
        String patientName,
        String action,
        String status,
        String actor,
        String reason,
        String timestamp
) {}