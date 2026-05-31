package com.finverse.notification.dto; import java.time.Instant; public record DecisionResponse(String service, String decision, String correlationId, Instant timestamp) {}
