package com.curavault.prescription.controller;

import com.curavault.prescription.domain.Prescription;
import com.curavault.prescription.dto.PrescriptionEvent;
import com.curavault.prescription.dto.PrescriptionRequest;
import com.curavault.prescription.dto.PrescriptionResponse;
import com.curavault.prescription.repository.PrescriptionRepository;
import com.curavault.prescription.service.KafkaProducerService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;

@RestController
@RequestMapping("/api/prescriptions")
public class PrescriptionController {

    private final KafkaProducerService kafkaProducerService;
    private final PrescriptionRepository prescriptionRepository;

    public PrescriptionController(KafkaProducerService kafkaProducerService,
                                  PrescriptionRepository prescriptionRepository) {
        this.kafkaProducerService = kafkaProducerService;
        this.prescriptionRepository = prescriptionRepository;
    }

    @PostMapping
    public ResponseEntity<PrescriptionResponse> draftPrescription(@Valid @RequestBody PrescriptionRequest request) {
        String prescriptionId = "rx-" + System.currentTimeMillis();

        Prescription prescription = new Prescription(
                prescriptionId,
                request.patientId(),
                request.drugName(),
                "PENDING_CHECK",
                null,
                Instant.now()
        );
        prescriptionRepository.save(prescription);

        try {
            kafkaProducerService.sendPrescriptionDrafted(new PrescriptionEvent(
                    request.patientId(),
                    request.drugName(),
                    "PENDING_CHECK",
                    Instant.now().toString()
            ));
        } catch (Exception e) {
            prescription.setStatus("FAILED");
            prescription.setReason("Kafka publish failed: " + e.getMessage());
            prescriptionRepository.save(prescription);
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
                    .body(new PrescriptionResponse(
                            prescriptionId,
                            request.patientId(),
                            request.drugName(),
                            "FAILED",
                            prescription.getReason()
                    ));
        }

        return ResponseEntity.ok(new PrescriptionResponse(
                prescriptionId,
                request.patientId(),
                request.drugName(),
                "PENDING_CHECK",
                null
        ));
    }

    @GetMapping("/{id}")
    public ResponseEntity<PrescriptionResponse> getPrescription(@PathVariable String id) {
        return prescriptionRepository.findByPrescriptionId(id)
                .map(p -> ResponseEntity.ok(new PrescriptionResponse(
                        p.getPrescriptionId(),
                        p.getPatientId(),
                        p.getDrugName(),
                        p.getStatus(),
                        p.getReason()
                )))
                .orElse(ResponseEntity.notFound().build());
    }
}