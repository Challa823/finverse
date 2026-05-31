package com.finverse.gateway.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.finverse.gateway.dto.AgentStatusResponse;
import com.finverse.gateway.realtime.AgentsWebSocketHub;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class AgentMonitoringService {
  private final Map<String, AgentStatusResponse.AgentStatus> store = new ConcurrentHashMap<>();
  private final AgentsWebSocketHub hub;
  private final ObjectMapper mapper = new ObjectMapper();

  public AgentMonitoringService(AgentsWebSocketHub hub) {
    this.hub = hub;
    seed();
  }

  public AgentStatusResponse snapshot() {
    List<AgentStatusResponse.AgentStatus> agents = store.values().stream().toList();
    int running = (int) agents.stream().filter(a -> "Running".equals(a.status())).count();
    int standby = (int) agents.stream().filter(a -> "Standby".equals(a.status())).count();
    int totalDecisions = agents.stream().mapToInt(AgentStatusResponse.AgentStatus::decisionsMade).sum();
    int totalEvents = agents.stream().mapToInt(AgentStatusResponse.AgentStatus::eventsProcessed).sum();
    int avgConf = (int) Math.round(agents.stream().mapToInt(AgentStatusResponse.AgentStatus::confidenceAvg).average().orElse(0));
    int avgHealth = (int) Math.round(agents.stream().mapToInt(AgentStatusResponse.AgentStatus::healthScore).average().orElse(0));
    return new AgentStatusResponse(agents.size(), running, standby, totalDecisions, totalEvents, avgConf, avgHealth, 11, agents);
  }

  public AgentStatusResponse.AgentStatus byId(String id) {
    AgentStatusResponse.AgentStatus a = store.get(id);
    if (a == null) throw new NoSuchElementException("Agent not found");
    return a;
  }

  public List<String> logs(String id) {
    AgentStatusResponse.AgentStatus a = byId(id);
    return List.of(
      Instant.now() + " :: task started :: " + a.currentObjective(),
      Instant.now() + " :: decision created :: " + a.recentDecision(),
      Instant.now() + " :: kafka event published :: agent-events",
      Instant.now() + " :: memory updated :: active context"
    );
  }

  public Map<String, Object> memory(String id) {
    AgentStatusResponse.AgentStatus a = byId(id);
    return Map.of("agent", a.name(), "shortTerm", List.of(a.currentObjective(), a.recentDecision()), "longTermTags", List.of("risk-awareness","budget-policy","fraud-signals"));
  }

  public AgentStatusResponse.AgentStatus restart(String id) {
    AgentStatusResponse.AgentStatus a = byId(id);
    AgentStatusResponse.AgentStatus updated = new AgentStatusResponse.AgentStatus(
      a.id(), a.name(), a.type(), "Running", Math.min(100, a.healthScore() + 2), a.confidenceAvg(), a.eventsProcessed(),
      a.decisionsMade(), 1, "just now", Math.max(12, a.latencyMs() - 10), a.memoryUsage(), Math.max(18, a.cpuUsage() - 5),
      a.riskHandled(), "Re-initializing agent pipelines", a.connectedAgents(), a.recentDecision(), "Resume orchestration loop"
    );
    store.put(id, updated);
    push("agent_restarted", updated);
    return updated;
  }

  public Map<String, Object> explain(String id) {
    AgentStatusResponse.AgentStatus a = byId(id);
    return Map.of("agent", a.name(), "explanation", a.name() + " decided: " + a.recentDecision() + ". Reasoning confidence: " + a.confidenceAvg() + "%.");
  }

  public void pushSnapshot() {
    try { hub.broadcast(mapper.writeValueAsString(Map.of("type","snapshot","data", snapshot()))); } catch (Exception ignored) {}
  }

  private void push(String type, AgentStatusResponse.AgentStatus agent) {
    try { hub.broadcast(mapper.writeValueAsString(Map.of("type", type, "agent", agent, "timestamp", Instant.now().toString()))); } catch (Exception ignored) {}
  }

  private void seed() {
    put("spending-agent","SpendingAgent","Execution","Running",96,89,1248,342,2,"18s ago",46,58,42,"Medium","Optimize monthly spending pattern",List.of("RiskAgent","InvestmentAgent"),"Reduced discretionary budget by 12%","Publish spending recommendations");
    put("fraud-agent","FraudAgent","Execution","Running",98,94,2584,621,3,"8s ago",31,62,55,"Critical","Detect transaction anomalies",List.of("RiskAgent","NotificationAgent"),"Blocked suspicious international transaction","Trigger user verification");
    put("risk-agent","RiskAgent","Execution","Running",95,91,1935,488,2,"11s ago",39,57,48,"High","Recalculate financial risk exposure",List.of("FraudAgent","LoanAgent"),"Health score changed from 78 to 62","Inform LoanAgent about stress");
    put("loan-agent","LoanAgent","Execution","Running",92,87,847,204,1,"34s ago",52,51,38,"Medium","Monitor EMI stress",List.of("RiskAgent","SpendingAgent"),"Suggested EMI restructuring","Wait for approval decision");
    put("investment-agent","InvestmentAgent","Execution","Standby",88,84,632,156,0,"2m ago",61,49,31,"Medium","Monitor portfolio exposure",List.of("RiskAgent","SpendingAgent"),"Suggested reducing high-risk assets by 12%","Rebalance after user approval");
    put("tax-agent","TaxAgent","Execution","Standby",86,82,421,98,0,"4m ago",66,45,28,"Low","Identify tax optimization opportunities",List.of("SpendingAgent"),"Suggested 80C utilization review","Generate tax optimization draft");
    put("ops-agent","OpsAgent","Operations","Standby",90,85,1024,211,0,"1m ago",40,53,35,"All","Monitor platform operations",List.of("All agents"),"Kafka event latency normalized","Continue platform health watch");
  }
  private void put(String id,String n,String t,String s,int h,int c,int e,int d,int tasks,String le,int l,int m,int cpu,String r,String obj,List<String> conn,String rd,String na){
    store.put(id, new AgentStatusResponse.AgentStatus(id,n,t,s,h,c,e,d,tasks,le,l,m,cpu,r,obj,conn,rd,na));
  }
}
