package com.finverse.gateway.controller;

import com.finverse.gateway.dto.FraudDecision;
import com.finverse.gateway.service.FraudDecisionService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;
import java.util.NoSuchElementException;

@RestController
@RequestMapping("/api/fraud")
public class FraudDecisionController {
  private final FraudDecisionService service;

  public FraudDecisionController(FraudDecisionService service) {
    this.service = service;
  }

  @GetMapping("/decisions")
  public List<FraudDecision> all() {
    return service.all();
  }

  @PostMapping("/simulate")
  public FraudDecision simulate() {
    return service.simulate();
  }

  @GetMapping("/decisions/{id}")
  public FraudDecision byId(@PathVariable String id) {
    try { return service.byId(id); }
    catch (NoSuchElementException ex) { throw new ResponseStatusException(HttpStatus.NOT_FOUND, ex.getMessage()); }
  }

  @PostMapping("/decisions/{id}/approve")
  public FraudDecision approve(@PathVariable String id) {
    try { return service.approve(id); }
    catch (NoSuchElementException ex) { throw new ResponseStatusException(HttpStatus.NOT_FOUND, ex.getMessage()); }
  }

  @PostMapping("/decisions/{id}/confirm-fraud")
  public FraudDecision confirmFraud(@PathVariable String id) {
    try { return service.confirmFraud(id); }
    catch (NoSuchElementException ex) { throw new ResponseStatusException(HttpStatus.NOT_FOUND, ex.getMessage()); }
  }

  @GetMapping("/audit/{auditId}")
  public Map<String, Object> audit(@PathVariable String auditId) {
    try { return service.audit(auditId); }
    catch (NoSuchElementException ex) { throw new ResponseStatusException(HttpStatus.NOT_FOUND, ex.getMessage()); }
  }
}
