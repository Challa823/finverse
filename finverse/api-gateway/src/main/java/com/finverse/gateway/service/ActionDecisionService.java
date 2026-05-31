package com.finverse.gateway.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.finverse.gateway.dto.ActionDecision;
import com.finverse.gateway.kafka.EventPublisher;
import com.finverse.gateway.realtime.ActionWebSocketHub;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class ActionDecisionService {
  private final Map<String, ActionDecision> store = new ConcurrentHashMap<>();
  private final EventPublisher publisher;
  private final ActionWebSocketHub webSocketHub;
  private final ObjectMapper mapper = new ObjectMapper();

  public ActionDecisionService(EventPublisher publisher, ActionWebSocketHub webSocketHub) {
    this.publisher = publisher;
    this.webSocketHub = webSocketHub;
  }

  public ActionDecision process(String eventType) {
    ActionDecision decision = template(eventType);
    store.put(decision.id(), decision);
    publish(decision, "ACTION_CREATED");
    return decision;
  }

  public List<ActionDecision> all() {
    return store.values().stream().sorted(Comparator.comparing(ActionDecision::timestamp).reversed()).toList();
  }

  public ActionDecision approve(String id) {
    ActionDecision existing = require(id);
    ActionDecision updated = new ActionDecision(
      existing.id(), existing.eventType(), existing.title(), "Completed", existing.riskLevel(),
      existing.confidence(), existing.agent(), existing.action(), existing.reason(), "Approved by user",
      Instant.now(), existing.auditId(), false
    );
    store.put(id, updated);
    publish(updated, "ACTION_APPROVED");
    return updated;
  }

  public ActionDecision reject(String id) {
    ActionDecision existing = require(id);
    ActionDecision updated = new ActionDecision(
      existing.id(), existing.eventType(), existing.title(), "Rejected", existing.riskLevel(),
      existing.confidence(), existing.agent(), existing.action(), existing.reason(), "Rejected by user; manual review triggered",
      Instant.now(), existing.auditId(), false
    );
    store.put(id, updated);
    publish(updated, "ACTION_REJECTED");
    return updated;
  }

  private ActionDecision require(String id) {
    ActionDecision d = store.get(id);
    if (d == null) throw new NoSuchElementException("Action not found");
    return d;
  }

  private void publish(ActionDecision action, String eventType) {
    try {
      String json = mapper.writeValueAsString(Map.of("eventType", eventType, "action", action));
      publisher.publish("audit-events", json);
      publisher.publish("notification-events", json);
      webSocketHub.broadcast(json);
    } catch (Exception ignored) {}
  }

  private ActionDecision template(String eventTypeRaw) {
    String e = eventTypeRaw == null ? "FRAUD" : eventTypeRaw.toUpperCase(Locale.ROOT);
    String id = "ACT-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
    String auditId = "AUD-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
    Instant now = Instant.now();
    return switch (e) {
      case "FRAUD" -> new ActionDecision(id, e, "Suspicious Transaction Blocked", "Auto-Executed", "Critical", 97, "FraudAgent + RiskAgent", "Temporarily blocked high-risk transaction", "Unusual location, amount, and transaction time detected", "User verification required", now, auditId, true);
      case "RISK" -> new ActionDecision(id, e, "Financial Risk Score Updated", "Processed", "High", 91, "RiskAgent", "Financial health score recalculated", "Salary drop and EMI burden increased", "Review loan restructuring options", now, auditId, false);
      case "LOAN" -> new ActionDecision(id, e, "EMI Restructuring Suggested", "Approval Required", "Medium", 88, "LoanAgent", "Suggested extending tenure by 6 months", "EMI-to-income ratio crossed safe threshold", "User approval needed", now, auditId, true);
      case "INVESTMENT" -> new ActionDecision(id, e, "Portfolio Rebalancing Recommended", "Suggested", "Medium", 84, "InvestmentAgent", "Reduce high-risk exposure by 12%", "Market volatility and reduced income detected", "Review recommendation", now, auditId, false);
      case "HEALTH" -> new ActionDecision(id, e, "Financial Health Score Changed", "Updated", "High", 93, "FinancialTwinAgent", "Health score updated from 78 to 62", "Salary reduction, increased expenses, and suspicious transaction", "Follow autonomous action plan", now, auditId, false);
      case "NOTIFY" -> new ActionDecision(id, e, "Customer Notification Sent", "Completed", "Low", 99, "NotificationAgent", "Sent personalized financial alert", "Critical financial event detected", "Await user response", now, auditId, false);
      default -> new ActionDecision(id, e, "Autonomous Action Processed", "Processed", "Medium", 80, "OpsAgent", "Processed domain event", "Cross-agent policy execution completed", "Monitor subsequent events", now, auditId, false);
    };
  }
}
