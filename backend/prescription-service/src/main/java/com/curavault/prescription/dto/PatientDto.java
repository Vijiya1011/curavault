package com.curavault.prescription.dto;

import java.util.List;

public record PatientDto(
        String id,
        String name,
        Integer age,
        String gender,
        List<MedicationDto> activeMeds,
        List<LabDto> recentLabs
) {

    public record MedicationDto(String name, String dosage) {}
    public record LabDto(String name, String value, String unit, String status) {}
}