package com.finverse.gateway.service;

import com.finverse.gateway.dto.FinancialTwinResponse;
import com.finverse.gateway.dto.FraudDecision;
import com.finverse.gateway.dto.VoiceAssistantResponse;
import com.finverse.gateway.dto.VoiceQueryRequest;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class VoiceAssistantService {
  private final FinancialTwinService twinService;
  private final FraudDecisionService fraudDecisionService;
  private final ExecutiveOperationsService executiveOperationsService;
  private final Map<String, List<VoiceAssistantResponse>> historyBySession = new ConcurrentHashMap<>();

  public VoiceAssistantService(
    FinancialTwinService twinService,
    FraudDecisionService fraudDecisionService,
    ExecutiveOperationsService executiveOperationsService
  ) {
    this.twinService = twinService;
    this.fraudDecisionService = fraudDecisionService;
    this.executiveOperationsService = executiveOperationsService;
  }

  public VoiceAssistantResponse query(VoiceQueryRequest request) {
    String transcript = Optional.ofNullable(request.transcript()).orElse("").trim();
    String lower = transcript.toLowerCase(Locale.ROOT);
    String userId = Optional.ofNullable(request.userId()).orElse("user-salaried-001");
    String sessionId = Optional.ofNullable(request.sessionId()).orElse("default-session");
    FinancialTwinResponse twin = twinService.get(userId);
    List<FraudDecision> fraud = fraudDecisionService.all();
    var ops = executiveOperationsService.snapshot();

    IntentResult intent = classify(lower);
    String response = buildResponse(intent.intent, transcript, twin, fraud, ops);
    List<String> actions = suggestedActions(intent.intent, twin);
    List<String> insights = generatedInsights(intent.intent, twin, fraud);
    VoiceAssistantResponse out = new VoiceAssistantResponse(
      "VRESP-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase(),
      transcript,
      response,
      intent.confidence,
      intent.agents,
      actions,
      insights,
      Instant.now(),
      null
    );
    historyBySession.computeIfAbsent(sessionId, k -> new ArrayList<>()).add(out);
    return out;
  }

  public List<VoiceAssistantResponse> history(String sessionId) {
    return historyBySession.getOrDefault(sessionId, List.of());
  }

  public Map<String, Object> explainDecision(String sessionId) {
    List<VoiceAssistantResponse> h = history(sessionId);
    if (h.isEmpty()) return Map.of("message", "No decisions in session history.");
    VoiceAssistantResponse last = h.get(h.size() - 1);
    return Map.of(
      "sessionId", sessionId,
      "lastTranscript", last.transcript(),
      "explanation", "Response generated with " + last.confidence() + "% confidence using agents: " + String.join(", ", last.involvedAgents())
    );
  }

  public Map<String, Object> generateActionPlan(String userId) {
    return twinService.actionPlan(userId == null ? "user-salaried-001" : userId);
  }

  private IntentResult classify(String text) {
    if (text.contains("fraud") || text.contains("blocked") || text.contains("suspicious")) return new IntentResult("fraud", 96, List.of("FraudAgent", "RiskAgent"));
    if (text.contains("spend") || text.contains("food") || text.contains("budget")) return new IntentResult("spending", 89, List.of("SpendingAgent"));
    if (text.contains("emi") || text.contains("loan")) return new IntentResult("loan", 88, List.of("LoanAgent", "RiskAgent"));
    if (text.contains("sip") || text.contains("invest")) return new IntentResult("investment", 85, List.of("InvestmentAgent", "RiskAgent"));
    if (text.contains("health") || text.contains("score") || text.contains("twin")) return new IntentResult("health", 92, List.of("FinancialTwinAgent", "RiskAgent"));
    if (text.contains("operational") || text.contains("operations") || text.contains("kafka")) return new IntentResult("ops", 90, List.of("OpsAgent"));
    return new IntentResult("general", 82, List.of("FinancialTwinAgent"));
  }

  private String buildResponse(String intent, String transcript, FinancialTwinResponse twin, List<FraudDecision> fraud, com.finverse.gateway.dto.ExecutiveOperationsResponse ops) {
    return switch (intent) {
      case "health" -> "Your financial health score is " + round(twin.healthScore()) + ". It moved due to EMI stress " + round(twin.emiStress()) + ", fraud risk " + round(twin.fraudRisk()) + ", and income stability " + round(twin.incomeStability()) + ".";
      case "fraud" -> {
        FraudDecision top = fraud.isEmpty() ? null : fraud.get(0);
        if (top == null) yield "No active fraud incidents found. Continuous monitoring is active.";
        yield "A suspicious transaction " + top.transactionId() + " for INR " + (int) top.amount() + " at " + top.merchant() + " was handled. Decision: " + top.decision() + " with " + top.confidence() + "% confidence.";
      }
      case "spending" -> "Your monthly expenses are approximately INR " + round(twin.monthlyExpenses()) + ". Recommendation: reduce discretionary spend by 12 percent and maintain six-month emergency reserves.";
      case "loan" -> "Current EMI stress is " + round(twin.emiStress()) + ". LoanAgent suggests restructuring options to improve monthly cashflow.";
      case "investment" -> "Investment readiness is " + round(twin.investmentReadiness()) + ". Increase SIP allocation only after risk stabilizes and liquidity coverage is secured.";
      case "ops" -> "Operational risk overview: system health " + ops.systemHealthScore() + "%, critical risk events " + ops.criticalRiskEvents() + ", pending approvals " + ops.approvalPending() + ".";
      default -> "Financial twin summary: health " + round(twin.healthScore()) + ", savings ratio " + round(twin.savingsRatio()) + "%, fraud risk " + round(twin.fraudRisk()) + ". Ask about fraud, EMI, spending, investments, or operations.";
    };
  }

  private List<String> suggestedActions(String intent, FinancialTwinResponse twin) {
    if ("fraud".equals(intent)) return List.of("Verify suspicious transaction", "Keep card freeze until confirmation");
    if ("loan".equals(intent)) return List.of("Review EMI restructure options", "Simulate tenure extension");
    if ("investment".equals(intent)) return List.of("Pause high-risk buys", "Stage SIP increase gradually");
    return twin.recommendedActions();
  }

  private List<String> generatedInsights(String intent, FinancialTwinResponse twin, List<FraudDecision> fraud) {
    List<String> base = new ArrayList<>();
    base.add("Risk level: " + twin.riskLevel());
    base.add("Twin status: " + twin.twinStatus());
    if (!fraud.isEmpty()) base.add("Latest fraud score: " + fraud.get(0).fraudScore());
    if ("ops".equals(intent)) base.add("Ops monitoring indicates stable throughput.");
    return base;
  }

  private double round(double d) { return Math.round(d * 100.0) / 100.0; }

  private record IntentResult(String intent, int confidence, List<String> agents) {}
}
