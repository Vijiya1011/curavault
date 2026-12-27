package com.curavault.prescription.controller;

import com.curavault.prescription.dto.PatientDto;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/patients")
public class PatientController {

    @GetMapping
    public List<PatientDto> getPatients() {
        return List.of(
                new PatientDto(
                        "pat-101",
                        "Aarav Sharma",
                        62,
                        "Male",
                        List.of(
                                new PatientDto.MedicationDto("Lisinopril", "10mg daily"),
                                new PatientDto.MedicationDto("Warfarin", "5mg daily")
                        ),
                        List.of(
                                new PatientDto.LabDto("Potassium", "5.8", "mmol/L", "HIGH"),
                                new PatientDto.LabDto("Creatinine", "1.9", "mg/dL", "HIGH")
                        )
                ),
                new PatientDto(
                        "pat-102",
                        "Priya Nair",
                        48,
                        "Female",
                        List.of(
                                new PatientDto.MedicationDto("Metformin", "500mg twice daily")
                        ),
                        List.of(
                                new PatientDto.LabDto("HbA1c", "6.4", "%", "NORMAL"),
                                new PatientDto.LabDto("Glucose", "110", "mg/dL", "NORMAL")
                        )
                )
        );
    }
}