package com.curavault.prescription.controller;

import com.curavault.prescription.dto.PrescriptionEvent;
import com.curavault.prescription.dto.PrescriptionRequest;
import com.curavault.prescription.dto.PrescriptionResponse;
import com.curavault.prescription.service.KafkaProducerService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;

@RestController
@RequestMapping("/api/prescriptions")
public class PrescriptionController {

    private final KafkaProducerService kafkaProducerService;

    public PrescriptionController(KafkaProducerService kafkaProducerService) {
        this.kafkaProducerService = kafkaProducerService;
    }

    @PostMapping
    public ResponseEntity<PrescriptionResponse> draftPrescription(@Valid @RequestBody PrescriptionRequest request) {
        PrescriptionResponse response = new PrescriptionResponse(
                "rx-" + System.currentTimeMillis(),
                request.patientId(),
                request.drugName(),
                "PENDING_CHECK"
        );

        kafkaProducerService.sendPrescriptionDrafted(new PrescriptionEvent(
                request.patientId(),
                request.drugName(),
                "PENDING_CHECK",
                Instant.now().toString()
        ));

        return ResponseEntity.ok(response);
    }
}