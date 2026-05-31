package com.finverse.orchestrator.realtime;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ThreadLocalRandom;
@Component
public class TelemetryPublisher {
  private final SimpMessagingTemplate messagingTemplate;
  public TelemetryPublisher(SimpMessagingTemplate messagingTemplate) { this.messagingTemplate = messagingTemplate; }
  @Scheduled(fixedRate = 2500)
  public void push() {
    var random = ThreadLocalRandom.current();
    Map<String, Object> payload = Map.of(
      "timestamp", Instant.now().toString(),
      "riskScore", random.nextInt(35, 89),
      "fraudAlerts", random.nextInt(0, 6),
      "healthScore", random.nextInt(42, 96),
      "activeAgents", random.nextInt(4, 8)
    );
    messagingTemplate.convertAndSend("/topic/telemetry", payload);
    messagingTemplate.convertAndSend("/topic/notifications", Map.of(
      "timestamp", Instant.now().toString(),
      "level", random.nextBoolean() ? "INFO" : "ALERT",
      "message", random.nextBoolean() ? "Risk mitigation policy executed" : "Fraud checkpoint escalated for review"
    ));
  }
}
