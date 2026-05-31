package com.finverse.gateway.kafka;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.finverse.gateway.service.AATwinService;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;
import java.util.Map;
@Component
public class EventConsumer {
  private final AATwinService twinService;
  private final ObjectMapper mapper = new ObjectMapper();
  public EventConsumer(AATwinService twinService) { this.twinService = twinService; }
  @KafkaListener(topics = "agent-events", groupId = "${spring.application.name}")
  public void onEvent(String payload){ System.out.println("[] consumed: " + payload); }
  @KafkaListener(topics = "financial-data-events", groupId = "${spring.application.name}")
  public void onFinancialEvent(String payload){
    try {
      Map<String, Object> map = mapper.readValue(payload, Map.class);
      if (map.containsKey("payload")) {
        twinService.ingest((Map<String, Object>) map.get("payload"));
      } else {
        twinService.ingest(map);
      }
    } catch (Exception ignored) {}
  }
}

