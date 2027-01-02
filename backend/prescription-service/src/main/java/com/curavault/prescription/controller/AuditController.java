package com.curavault.prescription.controller;

import com.curavault.prescription.dto.AuditEntryDto;
import com.curavault.prescription.repository.AuditEntryRepository;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/audit")
public class AuditController {

    private final AuditEntryRepository auditEntryRepository;

    public AuditController(AuditEntryRepository auditEntryRepository) {
        this.auditEntryRepository = auditEntryRepository;
    }

    @GetMapping
    public List<AuditEntryDto> getAuditLog() {
        return auditEntryRepository.findAllByOrderByTimestampDesc().stream()
                .map(entry -> new AuditEntryDto(
                        entry.getAuditId(),
                        entry.getPatientId(),
                        entry.getPatientName(),
                        entry.getAction(),
                        entry.getStatus(),
                        entry.getActor(),
                        entry.getReason(),
                        entry.getTimestamp().toString()
                ))
                .collect(Collectors.toList());
    }
}