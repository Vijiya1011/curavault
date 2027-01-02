package com.curavault.prescription.dto;

public record OverrideRequest(
        String reason,
        String notes
) {}