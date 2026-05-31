package com.finverse.gateway.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.finverse.gateway.dto.DecisionTimelineEvent;
import com.finverse.gateway.kafka.EventPublisher;
import com.finverse.gateway.realtime.DecisionTimelineWebSocketHub;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class DecisionTimelineService {
  private final Map<String, DecisionTimelineEvent> events = new ConcurrentHashMap<>();
  private final Map<String, Map<String, Object>> audits = new ConcurrentHashMap<>();
  private final EventPublisher publisher;
  private final DecisionTimelineWebSocketHub hub;
  private final ObjectMapper mapper = new ObjectMapper();

  public DecisionTimelineService(EventPublisher publisher, DecisionTimelineWebSocketHub hub) {
    this.publisher = publisher;
    this.hub = hub;
    seed();
  }

  public List<DecisionTimelineEvent> all() {
    return events.values().stream().sorted(Comparator.comparing(DecisionTimelineEvent::timestamp).reversed()).toList();
  }

  public DecisionTimelineEvent byId(String id) {
    DecisionTimelineEvent e = events.get(id);
    if (e == null) throw new NoSuchElementException("Timeline event not found");
    return e;
  }

  public Map<String, Object> audit(String auditId) {
    Map<String, Object> a = audits.get(auditId);
    if (a == null) throw new NoSuchElementException("Audit not found");
    return a;
  }

  public DecisionTimelineEvent simulate(String eventType) {
    DecisionTimelineEvent e = template(eventType);
    events.put(e.id(), e);
    Map<String, Object> audit = Map.of(
      "auditId", e.auditId(),
      "eventId", e.id(),
      "eventType", e.eventType(),
      "agent", e.agent(),
      "decision", e.decision(),
      "reason", e.reason(),
      "status", e.status(),
      "timestamp", e.timestamp().toString()
    );
    audits.put(e.auditId(), audit);
    publish(e, audit);
    return e;
  }

  private void publish(DecisionTimelineEvent e, Map<String, Object> audit) {
    try {
      String payload = mapper.writeValueAsString(Map.of("eventType", "DECISION_TIMELINE_EVENT", "event", e));
      publisher.publish("audit-events", mapper.writeValueAsString(audit));
      publisher.publish("agent-events", payload);
      hub.broadcast(payload);
    } catch (Exception ignored) {}
  }

  private void seed() {
    for (String e : List.of("FRAUD", "RISK", "LOAN", "INVESTMENT", "HEALTH", "NOTIFY")) simulate(e);
  }

  private DecisionTimelineEvent template(String eventTypeRaw) {
    String e = eventTypeRaw == null ? "FRAUD" : eventTypeRaw.toUpperCase(Locale.ROOT);
    String id = "DT-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
    Instant now = Instant.now();
    return switch (e) {
      case "FRAUD" -> new DecisionTimelineEvent(id, e, "Suspicious Transaction Detected", "FraudAgent", "Transaction temporarily blocked", "Unusual merchant, high amount, and abnormal transaction time detected", "Prevented potential financial loss of INR 24,500", "Critical", 97, "Auto-Executed", "AUD-FRAUD-1001", now);
      case "RISK" -> new DecisionTimelineEvent(id, e, "Risk Score Recalculated", "RiskAgent", "Financial risk score increased", "Salary drop, EMI burden, and fraud event increased financial stress", "Financial health score reduced from 78 to 62", "High", 91, "Processed", "AUD-RISK-1002", now);
      case "LOAN" -> new DecisionTimelineEvent(id, e, "EMI Stress Detected", "LoanAgent", "Loan restructuring recommended", "EMI-to-income ratio crossed safe threshold", "Recommended extending tenure by 6 months", "Medium", 88, "Approval Required", "AUD-LOAN-1003", now);
      case "INVESTMENT" -> new DecisionTimelineEvent(id, e, "Portfolio Risk Reviewed", "InvestmentAgent", "Portfolio rebalancing recommended", "Reduced income and market volatility increased exposure risk", "Suggested reducing high-risk assets by 12%", "Medium", 84, "Suggested", "AUD-INVEST-1004", now);
      case "HEALTH" -> new DecisionTimelineEvent(id, e, "Financial Health Score Updated", "FinancialTwinAgent", "Health score updated", "Salary reduction, increased spending, and fraud risk changed overall profile", "Health score changed from 78 to 62", "High", 93, "Updated", "AUD-HEALTH-1005", now);
      case "NOTIFY" -> new DecisionTimelineEvent(id, e, "Customer Notification Sent", "NotificationAgent", "Personalized financial alert generated", "Critical financial event detected and user needed immediate awareness", "Alert sent to dashboard and voice assistant", "Low", 99, "Completed", "AUD-NOTIFY-1006", now);
      default -> new DecisionTimelineEvent(id, e, "Autonomous Decision Processed", "OpsAgent", "Policy decision executed", "Cross-agent guardrails applied", "Decision committed to audit trail", "Medium", 80, "Processed", "AUD-OPS-1000", now);
    };
  }
}
