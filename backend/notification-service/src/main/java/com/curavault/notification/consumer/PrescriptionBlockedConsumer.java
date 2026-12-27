package com.curavault.notification.consumer;

import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import java.util.Map;

@Service
public class PrescriptionBlockedConsumer {

    private final SimpMessagingTemplate messagingTemplate;

    public PrescriptionBlockedConsumer(SimpMessagingTemplate messagingTemplate) {
        this.messagingTemplate = messagingTemplate;
    }

    @KafkaListener(topics = "prescription.blocked", groupId = "notification-service-group")
    public void onPrescriptionBlocked(Map<String, Object> alertPayload) {
        messagingTemplate.convertAndSend("/topic/alerts", alertPayload);
    }
}