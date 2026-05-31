package com.finverse.gateway.dto;

import java.util.List;

public record AgentStatusResponse(
  int activeAgents,
  int runningAgents,
  int standbyAgents,
  int totalDecisions,
  int eventsProcessed,
  int averageConfidence,
  int averageHealth,
  int agentCollaborationLinks,
  List<AgentStatus> agents
) {
  public record AgentStatus(
    String id,
    String name,
    String type,
    String status,
    int healthScore,
    int confidenceAvg,
    int eventsProcessed,
    int decisionsMade,
    int activeTasks,
    String lastExecution,
    int latencyMs,
    int memoryUsage,
    int cpuUsage,
    String riskHandled,
    String currentObjective,
    List<String> connectedAgents,
    String recentDecision,
    String nextAction
  ) {}
}
