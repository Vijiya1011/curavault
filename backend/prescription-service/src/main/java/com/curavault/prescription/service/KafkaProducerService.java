package com.curavault.prescription.service;

import com.curavault.prescription.dto.PrescriptionEvent;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.kafka.support.KafkaHeaders;
import org.springframework.messaging.Message;
import org.springframework.messaging.support.MessageBuilder;
import org.springframework.stereotype.Service;

@Service
public class KafkaProducerService {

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
        kafkaTemplate.send(message);
    }
}