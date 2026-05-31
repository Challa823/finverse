package com.finverse.gateway.controller;
import com.finverse.gateway.dto.*;
import com.finverse.gateway.repository.DecisionRepository;
import com.finverse.gateway.service.AATwinService;
import com.finverse.gateway.service.DecisionService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;
@RestController @RequestMapping("/api")
public class ApiController {
  private final DecisionService service;
  private final DecisionRepository repository;
  private final AATwinService twinService;
  public ApiController(DecisionService service, DecisionRepository repository, AATwinService twinService){this.service=service; this.repository = repository; this.twinService=twinService;}
  @GetMapping("/healthz") public Map<String,String> health(){ return Map.of("service","api-gateway","status","UP"); }
  @PostMapping("/decisions") public DecisionResponse decide(@Valid @RequestBody DecisionRequest request){ return service.process(request); }
  @GetMapping("/decisions")
  public List<DecisionView> decisions() {
    return repository.findTop25ByOrderByCreatedAtDesc().stream()
      .map(d -> new DecisionView(d.getId(), d.getEventType(), d.getCorrelationId(), d.getDecision(), d.getCreatedAt()))
      .toList();
  }
  @GetMapping("/dashboard/metrics")
  public DashboardMetrics metrics() {
    long total = repository.count();
    return new DashboardMetrics(
      total,
      repository.countByEventTypeIgnoreCase("FRAUD"),
      repository.countByEventTypeIgnoreCase("RISK"),
      repository.countByEventTypeIgnoreCase("LOAN"),
      repository.countByEventTypeIgnoreCase("INVESTMENT"),
      repository.countByEventTypeIgnoreCase("HEALTH")
    );
  }
  @GetMapping("/aa/twin-summary")
  public Map<String, Object> twinSummary() { return twinService.twinSummary(); }
  @GetMapping("/aa/spending-insights")
  public Map<String, Double> spendingInsights() { return twinService.spendingByCategoryCurrentMonth(); }
  @GetMapping("/aa/fraud-alerts")
  public List<Map<String, Object>> fraudAlerts() { return twinService.fraudAlerts(); }
}
