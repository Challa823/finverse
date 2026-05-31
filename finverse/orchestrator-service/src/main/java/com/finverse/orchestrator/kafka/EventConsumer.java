package com.finverse.orchestrator.kafka;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;
@Component
public class EventConsumer {
  @KafkaListener(topics = "agent-events", groupId = "${spring.application.name}")
  public void onEvent(String payload){ System.out.println("[] consumed: " + payload); }
}

