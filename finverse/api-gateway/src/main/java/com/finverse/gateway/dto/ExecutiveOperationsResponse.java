package com.finverse.gateway.dto;

import java.time.Instant;
import java.util.List;

public record ExecutiveOperationsResponse(
  int totalDecisions,
  int criticalRiskEvents,
  int fraudEvents,
  int healthEvents,
  int activeAgents,
  long kafkaEventsProcessed,
  int approvalPending,
  int autoExecuted,
  int twinCoverage,
  int systemHealthScore,
  int autonomousEfficiencyScore,
  List<LiveEvent> liveEvents,
  List<AgentMetrics> agentMetrics,
  List<RiskInsight> riskInsights,
  List<GovernanceEvent> governanceEvents,
  Instant lastUpdated
) {
  public record LiveEvent(String time, String category, String message, int confidence, String impact) {}
  public record AgentMetrics(String agent, String status, int health, int eventsProcessed, int decisionsMade, String lastExecution, int avgConfidence, String riskExposure) {}
  public record RiskInsight(String type, String severity, String trend, String detail) {}
  public record GovernanceEvent(String id, String type, String severity, String action, String status, String auditId) {}
}
