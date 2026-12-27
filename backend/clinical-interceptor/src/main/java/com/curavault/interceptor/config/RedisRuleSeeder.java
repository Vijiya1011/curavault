package com.curavault.interceptor.config;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.redis.core.StringRedisTemplate;

@Configuration
public class RedisRuleSeeder {

    @Bean
    CommandLineRunner seedRules(StringRedisTemplate redis) {
        return args -> {
            // Drug-lab interaction rules
            redis.opsForValue().set("drug:lab:ibuprofen",
                    "HIGH_POTASSIUM_CREATININE_WARNING: Ibuprofen may increase Potassium and Creatinine levels. Monitor for hyperkalemia and renal impairment.");
            redis.opsForValue().set("drug:lab:potassium",
                    "HYPERKALEMIA_RISK_PAT_101: Potassium-lab alert active for patient pat-101. Avoid potassium-sparing agents.");

            // Drug-drug interaction rules
            redis.opsForValue().set("drug:drug:warfarin:ibuprofen",
                    "BLEEDING_RISK: Warfarin combined with Ibuprofen significantly increases bleeding risk. Avoid concurrent use.");
        };
    }
}