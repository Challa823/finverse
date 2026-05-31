package com.finverse.gateway.controller;

import com.finverse.gateway.dto.ExecutiveOperationsResponse;
import com.finverse.gateway.service.ExecutiveOperationsService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/executive")
public class ExecutiveOperationsController {
  private final ExecutiveOperationsService service;
  public ExecutiveOperationsController(ExecutiveOperationsService service) { this.service = service; }

  @GetMapping("/operations")
  public ExecutiveOperationsResponse operations() {
    var s = service.snapshot();
    service.broadcast(s);
    return s;
  }

  @GetMapping("/agents")
  public List<ExecutiveOperationsResponse.AgentMetrics> agents() { return service.snapshot().agentMetrics(); }

  @GetMapping("/risk")
  public List<ExecutiveOperationsResponse.RiskInsight> risk() { return service.snapshot().riskInsights(); }

  @GetMapping("/events")
  public List<ExecutiveOperationsResponse.LiveEvent> events() { return service.snapshot().liveEvents(); }

  @GetMapping("/governance")
  public List<ExecutiveOperationsResponse.GovernanceEvent> governance() { return service.snapshot().governanceEvents(); }
}
