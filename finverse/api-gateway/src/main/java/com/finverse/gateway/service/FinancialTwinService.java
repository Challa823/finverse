package com.finverse.gateway.service;

import com.finverse.gateway.dto.*;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class FinancialTwinService {
  private final AATwinService aaTwinService;
  private final Map<String, FinancialTwinResponse> cache = new ConcurrentHashMap<>();

  public FinancialTwinService(AATwinService aaTwinService) {
    this.aaTwinService = aaTwinService;
  }

  public FinancialTwinResponse get(String userId) {
    return cache.computeIfAbsent(userId, this::build);
  }

  public FinancialTwinResponse refresh(String userId) {
    FinancialTwinResponse updated = build(userId);
    cache.put(userId, updated);
    return updated;
  }

  public Map<String, Object> explain(String userId) {
    FinancialTwinResponse t = get(userId);
    return Map.of(
      "userId", t.userId(),
      "healthScore", t.healthScore(),
      "explanation", t.aiSummary(),
      "drivers", List.of(
        "Savings ratio at " + t.savingsRatio() + " percent",
        "EMI stress at " + t.emiStress(),
        "Fraud risk at " + t.fraudRisk(),
        "Income stability at " + t.incomeStability()
      )
    );
  }

  public Map<String, Object> actionPlan(String userId) {
    FinancialTwinResponse t = get(userId);
    return Map.of(
      "userId", userId,
      "generatedAt", Instant.now().toString(),
      "riskLevel", t.riskLevel(),
      "actions", t.recommendedActions(),
      "agentInsights", t.agentInsights()
    );
  }

  private FinancialTwinResponse build(String userId) {
    Map<String, Object> s = aaTwinService.twinSummary();
    double health = d(s.get("financialHealthScore"));
    double savingsRatio = d(s.get("savingsRatio"));
    double incomeStability = d(s.get("incomeStability"));
    double fraudRisk = d(s.get("fraudRiskScore"));
    double emiStress = d(s.get("emiStressScore"));
    double investmentReadiness = d(s.get("investmentReadiness"));
    double monthlyExpenses = d(s.get("monthlySpending"));
    double monthlyIncome = Math.max(120000, monthlyExpenses * 1.98);
    double availableBalance = Math.max(100000, monthlyIncome * 1.36);
    double investments = Math.max(350000, monthlyIncome * 4.86);
    double savings = Math.max(0, monthlyIncome - monthlyExpenses);

    String riskLevel = health >= 82 ? "Excellent" : health >= 72 ? "Good" : health >= 55 ? "Medium" : "High Risk";
    String summary = "Your financial health is " + (health >= 70 ? "stable" : "moderate")
      + ". Savings ratio is " + (savingsRatio >= 45 ? "strong" : "under pressure")
      + ", while EMI stress and investment readiness require attention. Fraud signals are "
      + (fraudRisk < 12 ? "low" : "elevated") + ", and income stability needs monitoring.";

    List<String> actions = List.of(
      "Reduce discretionary expenses by 12%",
      "Maintain emergency fund for 6 months",
      "Review EMI restructuring options",
      "Increase SIP allocation after risk stabilization",
      "Continue fraud monitoring"
    );
    List<AgentInsight> insights = List.of(
      new AgentInsight("SpendingAgent", "Discretionary spending increased by 18% compared to last month.", 89, "Medium"),
      new AgentInsight("RiskAgent", "EMI stress is approaching warning threshold due to income volatility.", 91, "High"),
      new AgentInsight("InvestmentAgent", "Investment readiness is moderate. Build liquidity before increasing exposure.", 84, "Medium"),
      new AgentInsight("LoanAgent", "Loan restructuring may improve monthly cashflow by INR 8,500.", 87, "Medium"),
      new AgentInsight("FraudAgent", "Fraud risk is currently low, but continuous monitoring is active.", 95, "Low")
    );
    List<FinancialDistribution> distribution = List.of(
      fd("Needs", monthlyExpenses * 0.44, monthlyIncome),
      fd("Wants", monthlyExpenses * 0.18, monthlyIncome),
      fd("Investments", investments * 0.05, monthlyIncome),
      fd("EMI", monthlyExpenses * 0.2, monthlyIncome),
      fd("Emergency Fund", savings * 0.4, monthlyIncome)
    );

    return new FinancialTwinResponse(
      userId, "Chandra", round(health), round(savingsRatio), round(incomeStability), round(fraudRisk), round(emiStress), round(investmentReadiness),
      round(monthlyIncome), round(monthlyExpenses), round(availableBalance), 2, round(investments),
      riskLevel, "Active", Instant.now(), summary, actions, insights,
      new CashflowSummary(round(monthlyIncome), round(monthlyExpenses), round(savings), round(availableBalance)),
      distribution
    );
  }

  private FinancialDistribution fd(String c, double amount, double total) {
    return new FinancialDistribution(c, round(amount), round((amount / Math.max(1, total)) * 100));
  }
  private double d(Object v) { try { return Double.parseDouble(String.valueOf(v)); } catch (Exception e) { return 0; } }
  private double round(double v) { return Math.round(v * 100.0) / 100.0; }
}
