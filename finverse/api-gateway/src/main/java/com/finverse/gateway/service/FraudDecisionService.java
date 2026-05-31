package com.finverse.gateway.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.finverse.gateway.dto.FraudDecision;
import com.finverse.gateway.kafka.EventPublisher;
import com.finverse.gateway.realtime.FraudWebSocketHub;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class FraudDecisionService {
  private final Map<String, FraudDecision> store = new ConcurrentHashMap<>();
  private final Map<String, Map<String, Object>> audits = new ConcurrentHashMap<>();
  private final EventPublisher publisher;
  private final FraudWebSocketHub hub;
  private final ObjectMapper mapper = new ObjectMapper();
  private int seed = 9001;

  public FraudDecisionService(EventPublisher publisher, FraudWebSocketHub hub) {
    this.publisher = publisher;
    this.hub = hub;
    simulate();
    simulate();
  }

  public List<FraudDecision> all() {
    return store.values().stream().sorted(Comparator.comparing(FraudDecision::timestamp).reversed()).toList();
  }

  public FraudDecision byId(String id) {
    FraudDecision d = store.get(id);
    if (d == null) throw new NoSuchElementException("Fraud decision not found");
    return d;
  }

  public FraudDecision simulate() {
    FraudDecision d = template(seed++);
    store.put(d.id(), d);
    Map<String, Object> audit = Map.of(
      "auditId", d.auditId(),
      "decisionId", d.id(),
      "transactionId", d.transactionId(),
      "riskLevel", d.riskLevel(),
      "fraudScore", d.fraudScore(),
      "agent", d.agent(),
      "status", d.status(),
      "timestamp", d.timestamp().toString()
    );
    audits.put(d.auditId(), audit);
    publish(d, audit, "FRAUD_SIMULATED");
    return d;
  }

  public FraudDecision approve(String id) {
    FraudDecision e = byId(id);
    FraudDecision d = new FraudDecision(e.id(), e.transactionId(), Instant.now(), e.merchant(), e.amount(), e.currency(), e.channel(), e.location(), e.fraudType(), "Low", Math.max(20, e.fraudScore() - 35), Math.max(70, e.confidence() - 8), e.agent(), "Transaction approved after verification", e.reason(), "Payment released with additional monitoring", "Monitoring", e.auditId());
    store.put(id, d);
    publish(d, audits.getOrDefault(d.auditId(), Map.of()), "FRAUD_APPROVED");
    return d;
  }

  public FraudDecision confirmFraud(String id) {
    FraudDecision e = byId(id);
    FraudDecision d = new FraudDecision(e.id(), e.transactionId(), Instant.now(), e.merchant(), e.amount(), e.currency(), e.channel(), e.location(), e.fraudType(), "Critical", Math.min(99, e.fraudScore() + 6), Math.min(99, e.confidence() + 3), "FraudAgent + RiskAgent", "Fraud confirmed", e.reason(), "Card frozen, merchant blocked, and recovery workflow triggered", "Blocked", e.auditId());
    store.put(id, d);
    publish(d, audits.getOrDefault(d.auditId(), Map.of()), "FRAUD_CONFIRMED");
    return d;
  }

  public Map<String, Object> audit(String auditId) {
    Map<String, Object> a = audits.get(auditId);
    if (a == null) throw new NoSuchElementException("Audit not found");
    return a;
  }

  private FraudDecision template(int n) {
    String id = "FRD-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
    if (n % 2 == 1) {
      return new FraudDecision(
        id, "TXN-FRD-" + n, Instant.now(), "Unknown Crypto Exchange", 24500, "INR", "Card", "Singapore",
        "Geo-Anomaly + High-Risk Merchant", "Critical", 96, 97, "FraudAgent + RiskAgent",
        "Transaction temporarily blocked",
        "Transaction occurred from an unusual country, high-risk merchant category, and abnormal spending time.",
        "Card transaction blocked and user verification triggered.",
        "Auto-Executed", "AUD-FRAUD-1001"
      );
    }
    return new FraudDecision(
      id, "TXN-FRD-" + n, Instant.now(), "Unknown UPI Handle", 8999, "INR", "UPI", "Hyderabad",
      "Time-Anomaly + Behavioral Deviation", "High", 87, 92, "FraudAgent",
      "Transaction held for review",
      "Unusual midnight payment pattern and merchant not seen in historical behavior.",
      "Payment marked for manual confirmation.",
      "Review Required", "AUD-FRAUD-1002"
    );
  }

  private void publish(FraudDecision d, Map<String, Object> audit, String eventType) {
    try {
      String wsPayload = mapper.writeValueAsString(Map.of("eventType", eventType, "fraudDecision", d));
      publisher.publish("fraud-events", mapper.writeValueAsString(d));
      publisher.publish("audit-events", mapper.writeValueAsString(audit));
      hub.broadcast(wsPayload);
    } catch (Exception ignored) {}
  }
}
