package com.finverse.fraud.service;
import com.finverse.fraud.dto.*;
import com.finverse.fraud.entity.DecisionEntity;
import com.finverse.fraud.kafka.EventPublisher;
import com.finverse.fraud.repository.DecisionRepository;
import org.springframework.stereotype.Service;
import java.time.Instant;
import java.util.Map;
@Service
public class DecisionService {
  private final DecisionRepository repo; private final EventPublisher publisher;
  public DecisionService(DecisionRepository repo, EventPublisher publisher){this.repo=repo; this.publisher=publisher;}

  private String resolveTopic(String eventType) {
    if (eventType == null) return "agent-events";
    Map<String,String> topicMap = Map.of(
      "FRAUD", "fraud-events",
      "RISK", "risk-events",
      "LOAN", "loan-events",
      "INVESTMENT", "investment-events",
      "HEALTH", "financial-health-events",
      "NOTIFY", "notification-events"
    );
    return topicMap.getOrDefault(eventType.toUpperCase(), "agent-events");
  }

  public DecisionResponse process(DecisionRequest req){
    String decision = "Processed " + req.eventType() + " in fraud-service";
    DecisionEntity e=new DecisionEntity(); e.setEventType(req.eventType()); e.setCorrelationId(req.correlationId()); e.setDecision(decision); repo.save(e);
    String topic = resolveTopic(req.eventType());
    publisher.publish(topic, req.eventType()+":"+decision);
    publisher.publish("audit-events", req.eventType()+":"+decision);
    return new DecisionResponse("fraud-service", decision, req.correlationId(), Instant.now());
  }
}
