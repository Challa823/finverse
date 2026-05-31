package com.finverse.gateway.controller;

import com.finverse.gateway.dto.DecisionTimelineEvent;
import com.finverse.gateway.service.DecisionTimelineService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;
import java.util.NoSuchElementException;

@RestController
@RequestMapping("/api")
public class DecisionTimelineController {
  private final DecisionTimelineService service;

  public DecisionTimelineController(DecisionTimelineService service) {
    this.service = service;
  }

  @GetMapping("/decision-timeline")
  public List<DecisionTimelineEvent> all() {
    return service.all();
  }

  @PostMapping("/decision-timeline/simulate")
  public DecisionTimelineEvent simulate(@RequestParam(defaultValue = "FRAUD") String eventType) {
    return service.simulate(eventType);
  }

  @GetMapping("/decision-timeline/{id}")
  public DecisionTimelineEvent byId(@PathVariable String id) {
    try { return service.byId(id); }
    catch (NoSuchElementException ex) { throw new ResponseStatusException(HttpStatus.NOT_FOUND, ex.getMessage()); }
  }

  @GetMapping("/audit/{auditId}")
  public Map<String, Object> audit(@PathVariable String auditId) {
    try { return service.audit(auditId); }
    catch (NoSuchElementException ex) { throw new ResponseStatusException(HttpStatus.NOT_FOUND, ex.getMessage()); }
  }
}
