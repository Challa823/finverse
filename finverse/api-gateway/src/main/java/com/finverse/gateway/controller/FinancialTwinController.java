package com.finverse.gateway.controller;

import com.finverse.gateway.dto.FinancialTwinResponse;
import com.finverse.gateway.service.FinancialTwinService;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/financial-twin")
public class FinancialTwinController {
  private final FinancialTwinService service;

  public FinancialTwinController(FinancialTwinService service) {
    this.service = service;
  }

  @GetMapping("/{userId}")
  public FinancialTwinResponse get(@PathVariable String userId) {
    return service.get(userId);
  }

  @PostMapping("/{userId}/refresh")
  public FinancialTwinResponse refresh(@PathVariable String userId) {
    return service.refresh(userId);
  }

  @GetMapping("/{userId}/explain")
  public Map<String, Object> explain(@PathVariable String userId) {
    return service.explain(userId);
  }

  @PostMapping("/{userId}/action-plan")
  public Map<String, Object> actionPlan(@PathVariable String userId) {
    return service.actionPlan(userId);
  }
}
