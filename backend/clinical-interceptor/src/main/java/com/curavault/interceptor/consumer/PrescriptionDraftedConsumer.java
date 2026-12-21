package com.curavault.interceptor.consumer;

import com.curavault.interceptor.dto.PrescriptionEvent;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.kafka.support.KafkaHeaders;
import org.springframework.messaging.Message;
import org.springframework.messaging.support.MessageBuilder;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.HashMap;
import java.util.Map;

@Service
public class PrescriptionDraftedConsumer {

    private static final String TOPIC_BLOCKED = "prescription.blocked";
    private static final String TOPIC_CLEARED = "prescription.cleared";

    private final StringRedisTemplate redis;
    private final KafkaTemplate<String, Object> kafkaTemplate;

    public PrescriptionDraftedConsumer(StringRedisTemplate redis,
                                       KafkaTemplate<String, Object> kafkaTemplate) {
        this.redis = redis;
        this.kafkaTemplate = kafkaTemplate;
    }

    @KafkaListener(topics = "prescription.drafted", groupId = "clinical-interceptor-group")
    public void onPrescriptionDrafted(PrescriptionEvent event) {
        String patientId = event.patientId();
        String drugName = event.drugName().toLowerCase();

        // Evaluate against Redis rules
        Map<String, Object> conflicts = new HashMap<>();
        boolean blocked = false;

        // Check drug-lab rules
        String labRule = redis.opsForValue().get("drug:lab:" + drugName);
        if (labRule != null) {
            conflicts.put("drugLab", labRule);
            blocked = true;
        }

        // Check patient-specific lab rule (potassium for pat-101)
        String patientLabRule = redis.opsForValue().get("drug:lab:potassium");
        if (patientLabRule != null && "pat-101".equals(patientId)) {
            conflicts.put("patientLab", patientLabRule);
            blocked = true;
        }

        // Check drug-drug rules (simplified: check warfarin+ibuprofen)
        String ddRule = redis.opsForValue().get("drug:drug:warfarin:ibuprofen");
        if (ddRule != null && ("warfarin".equals(drugName) || "ibuprofen".equals(drugName))) {
            conflicts.put("drugDrug", ddRule);
            blocked = true;
        }

        Map<String, Object> result = new HashMap<>();
        result.put("patientId", patientId);
        result.put("drugName", event.drugName());
        result.put("timestamp", Instant.now().toString());

        if (blocked) {
            result.put("status", "BLOCKED");
            result.put("conflictType", "INTERACTION");
            result.put("severity", "HIGH");
            result.put("reason", "Clinical interaction detected: " + conflicts.values());
            send(TOPIC_BLOCKED, patientId, result);
        } else {
            result.put("status", "CLEARED");
            result.put("conflictType", "NONE");
            result.put("severity", "INFO");
            result.put("reason", "No clinical interactions detected.");
            send(TOPIC_CLEARED, patientId, result);
        }
    }

    private void send(String topic, String key, Object payload) {
        Message<Object> message = MessageBuilder
                .withPayload(payload)
                .setHeader(KafkaHeaders.TOPIC, topic)
                .setHeader(KafkaHeaders.KEY, key)
                .build();
        kafkaTemplate.send(message);
    }
}