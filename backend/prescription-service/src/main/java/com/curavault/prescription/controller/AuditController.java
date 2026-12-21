package com.curavault.prescription.controller;

import com.curavault.prescription.dto.AuditEntryDto;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/audit")
public class AuditController {

    @GetMapping
    public List<AuditEntryDto> getAuditLog() {
        return List.of(
                new AuditEntryDto(
                        "aud-001",
                        "pat-101",
                        "Aarav Sharma",
                        "PRESCRIPTION_OVERRIDDEN",
                        "OVERRIDDEN",
                        "Dr. Smith (DOCTOR)",
                        "Clinical judgment - patient monitored closely",
                        "2026-12-19T14:30:00Z"
                ),
                new AuditEntryDto(
                        "aud-002",
                        "pat-102",
                        "Priya Nair",
                        "ALERT_CLEARED",
                        "CLEARED",
                        "R. Patel (PHARMACIST)",
                        "Lab values reviewed - within acceptable range",
                        "2026-12-18T11:20:00Z"
                )
        );
    }
}