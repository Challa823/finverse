package com.finverse.gateway.dto; import java.time.Instant; public record DecisionView(Long id, String eventType, String correlationId, String decision, Instant createdAt) {}
