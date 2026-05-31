package com.finverse.gateway.controller;

import com.finverse.gateway.dto.ActionDecision;
import com.finverse.gateway.service.ActionDecisionService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.NoSuchElementException;

@RestController
@RequestMapping("/api/actions")
public class ActionController {
  private final ActionDecisionService service;

  public ActionController(ActionDecisionService service) {
    this.service = service;
  }

  @PostMapping("/process/{eventType}")
  public ActionDecision process(@PathVariable String eventType) {
    return service.process(eventType);
  }

  @GetMapping
  public List<ActionDecision> all() {
    return service.all();
  }

  @PostMapping("/{id}/approve")
  public ActionDecision approve(@PathVariable String id) {
    try { return service.approve(id); }
    catch (NoSuchElementException ex) { throw new ResponseStatusException(HttpStatus.NOT_FOUND, ex.getMessage()); }
  }

  @PostMapping("/{id}/reject")
  public ActionDecision reject(@PathVariable String id) {
    try { return service.reject(id); }
    catch (NoSuchElementException ex) { throw new ResponseStatusException(HttpStatus.NOT_FOUND, ex.getMessage()); }
  }
}
