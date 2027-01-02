package com.curavault.prescription.service;

import com.curavault.prescription.dto.PrescriptionEvent;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.kafka.support.KafkaHeaders;
import org.springframework.messaging.Message;
import org.springframework.messaging.support.MessageBuilder;
import org.springframework.stereotype.Service;

import java.util.concurrent.TimeUnit;

@Service
public class KafkaProducerService {

    private static final Logger log = LoggerFactory.getLogger(KafkaProducerService.class);

    private static final String TOPIC = "prescription.drafted";

    private final KafkaTemplate<String, PrescriptionEvent> kafkaTemplate;

    public KafkaProducerService(KafkaTemplate<String, PrescriptionEvent> kafkaTemplate) {
        this.kafkaTemplate = kafkaTemplate;
    }

    public void sendPrescriptionDrafted(PrescriptionEvent event) {
        Message<PrescriptionEvent> message = MessageBuilder
                .withPayload(event)
                .setHeader(KafkaHeaders.TOPIC, TOPIC)
                .setHeader(KafkaHeaders.KEY, event.patientId())
                .build();
        try {
            kafkaTemplate.send(message).get(5, TimeUnit.SECONDS);
        } catch (Exception e) {
            log.error("Failed to publish prescription.drafted event for patient {} within timeout", event.patientId(), e);
            throw new RuntimeException("Kafka publish failed for prescription.drafted", e);
        }
    }
}