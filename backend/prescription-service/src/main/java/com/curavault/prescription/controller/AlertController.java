package com.curavault.prescription.controller;

import com.curavault.prescription.dto.AlertDto;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/alerts")
public class AlertController {

    @GetMapping
    public List<AlertDto> getAlerts(@RequestParam(required = false) String status) {
        return List.of(
                new AlertDto(
                        "alt-001",
                        "pat-101",
                        "Aarav Sharma",
                        "DRUG_LAB",
                        "HIGH",
                        "OPEN",
                        "Lisinopril may increase Potassium (current 5.8 mmol/L - HIGH). Monitor for hyperkalemia.",
                        "2026-12-20T10:15:00Z"
                ),
                new AlertDto(
                        "alt-002",
                        "pat-101",
                        "Aarav Sharma",
                        "DRUG_DRUG",
                        "HIGH",
                        "OPEN",
                        "Warfarin + Ibuprofen interaction increases bleeding risk. Avoid concurrent use.",
                        "2026-12-20T09:45:00Z"
                )
        );
    }
}