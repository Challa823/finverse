package com.finverse.gateway.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.finverse.gateway.dto.ExecutiveOperationsResponse;
import com.finverse.gateway.realtime.ExecutiveWebSocketHub;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Random;

@Service
public class ExecutiveOperationsService {
  private final ExecutiveWebSocketHub hub;
  private final ObjectMapper mapper = new ObjectMapper();
  private final Random random = new Random();

  public ExecutiveOperationsService(ExecutiveWebSocketHub hub) {
    this.hub = hub;
  }

  public ExecutiveOperationsResponse snapshot() {
    var liveEvents = List.of(
      new ExecutiveOperationsResponse.LiveEvent(t(), "FRAUD", "FraudAgent blocked suspicious international transaction", 97, "INR 24,500 prevented"),
      new ExecutiveOperationsResponse.LiveEvent(t(), "LOAN", "LoanAgent recommended EMI restructuring", 88, "INR 8,500 monthly savings"),
      new ExecutiveOperationsResponse.LiveEvent(t(), "INVESTMENT", "InvestmentAgent rebalanced portfolio exposure", 84, "Risk reduced by 12%"),
      new ExecutiveOperationsResponse.LiveEvent(t(), "RISK", "RiskAgent recalibrated risk score for salary volatility", 91, "Health score protected")
    );
    var agents = List.of(
      am("FraudAgent","Active",96,1820,427,"20s ago",95,"Critical"),
      am("SpendingAgent","Active",93,1410,365,"33s ago",89,"Medium"),
      am("RiskAgent","Active",94,1358,388,"12s ago",91,"High"),
      am("LoanAgent","Active",92,843,244,"1m ago",87,"Medium"),
      am("InvestmentAgent","Active",90,1024,311,"45s ago",84,"Medium"),
      am("NotificationAgent","Active",98,2288,672,"8s ago",97,"Low"),
      am("FinancialTwinAgent","Active",95,1199,296,"27s ago",93,"High")
    );
    var risks = List.of(
      new ExecutiveOperationsResponse.RiskInsight("Fraud hotspots", "Critical", "Up", "Cross-border card attempts increased in 24h"),
      new ExecutiveOperationsResponse.RiskInsight("EMI stress", "High", "Up", "Income volatility pushing debt pressure"),
      new ExecutiveOperationsResponse.RiskInsight("Behavior anomalies", "Medium", "Flat", "Night-time transaction deviations observed")
    );
    var gov = List.of(
      new ExecutiveOperationsResponse.GovernanceEvent("GOV-1001","Policy Violation","High","Escalated to OpsAgent","Open","AUD-GOV-1001"),
      new ExecutiveOperationsResponse.GovernanceEvent("GOV-1002","Approval Required","Medium","Pending executive confirmation","Pending","AUD-GOV-1002"),
      new ExecutiveOperationsResponse.GovernanceEvent("GOV-1003","Explainability Review","Low","Decision rationale archived","Closed","AUD-GOV-1003")
    );
    int total = 148 + random.nextInt(5);
    return new ExecutiveOperationsResponse(
      total, 5, 12, 24, 7, 12584 + random.nextInt(120),
      3, 97, 98, 96, 94, liveEvents, agents, risks, gov, Instant.now()
    );
  }

  public void broadcast(ExecutiveOperationsResponse r) {
    try { hub.broadcast(mapper.writeValueAsString(r)); } catch (Exception ignored) {}
  }

  private ExecutiveOperationsResponse.AgentMetrics am(String a,String s,int h,int e,int d,String l,int c,String r){
    return new ExecutiveOperationsResponse.AgentMetrics(a,s,h,e,d,l,c,r);
  }
  private String t() { return LocalTime.now().format(DateTimeFormatter.ofPattern("hh:mm a")); }
}
