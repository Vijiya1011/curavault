package com.curavault.notification.consumer;

import com.curavault.notification.dto.AlertDto;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import java.util.Map;
import java.util.UUID;

@Service
public class PrescriptionBlockedConsumer {

    private final SimpMessagingTemplate messagingTemplate;
    private final ObjectMapper objectMapper;

    public PrescriptionBlockedConsumer(SimpMessagingTemplate messagingTemplate,
                                       ObjectMapper objectMapper) {
        this.messagingTemplate = messagingTemplate;
        this.objectMapper = objectMapper;
    }

    @KafkaListener(topics = "prescription.blocked", groupId = "notification-service-group")
    public void onPrescriptionBlocked(Map<String, Object> alertPayload) {
        String patientId = (String) alertPayload.get("patientId");
        String drugName = (String) alertPayload.get("drugName");
        String reason = (String) alertPayload.get("reason");
        String severity = (String) alertPayload.get("severity");
        String timestamp = (String) alertPayload.get("timestamp");

        AlertDto alert = new AlertDto(
                "alert-" + UUID.randomUUID(),
                patientId,
                patientNameFor(patientId),
                "DRUG_LAB",
                severity,
                "OPEN",
                reason != null ? reason : "Clinical interaction detected for " + drugName,
                timestamp
        );

        try {
            String json = objectMapper.writeValueAsString(alert);
            System.out.println("[STOMP BACKEND] Sending to /topic/alerts: " + json);
            messagingTemplate.convertAndSend("/topic/alerts", json);
            System.out.println("[STOMP BACKEND] convertAndSend completed successfully");
        } catch (Exception e) {
            System.out.println("[STOMP BACKEND] ERROR in convertAndSend: " + e.getMessage());
            throw new RuntimeException("Failed to serialize and send STOMP alert", e);
        }
    }

    private String patientNameFor(String patientId) {
        if ("pat-101".equals(patientId)) return "Aarav Sharma";
        if ("pat-102".equals(patientId)) return "Priya Nair";
        return "Unknown Patient";
    }
}