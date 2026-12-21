package com.curavault.interceptor.dto;

public record PrescriptionEvent(
        String patientId,
        String drugName,
        String status,
        String timestamp
) {}