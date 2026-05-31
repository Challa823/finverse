package com.finverse.gateway.dto;

import java.time.Instant;
import java.util.List;

public record FinancialTwinResponse(
  String userId,
  String userName,
  double healthScore,
  double savingsRatio,
  double incomeStability,
  double fraudRisk,
  double emiStress,
  double investmentReadiness,
  double monthlyIncome,
  double monthlyExpenses,
  double availableBalance,
  int activeLoans,
  double investments,
  String riskLevel,
  String twinStatus,
  Instant lastUpdated,
  String aiSummary,
  List<String> recommendedActions,
  List<AgentInsight> agentInsights,
  CashflowSummary cashflow,
  List<FinancialDistribution> distribution
) {}
