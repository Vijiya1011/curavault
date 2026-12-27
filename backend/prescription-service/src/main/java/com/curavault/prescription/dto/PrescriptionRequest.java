package com.curavault.prescription.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record PrescriptionRequest(
        @NotNull String patientId,
        @NotBlank String drugName
) {}