package com.curavault.notification.dto;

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