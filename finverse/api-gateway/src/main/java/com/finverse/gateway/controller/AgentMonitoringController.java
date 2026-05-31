package com.finverse.gateway.controller;

import com.finverse.gateway.dto.AgentStatusResponse;
import com.finverse.gateway.service.AgentMonitoringService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;
import java.util.NoSuchElementException;

@RestController
@RequestMapping("/api/agents")
public class AgentMonitoringController {
  private final AgentMonitoringService service;
  public AgentMonitoringController(AgentMonitoringService service) { this.service = service; }

  @GetMapping("/status")
  public AgentStatusResponse status() {
    var s = service.snapshot();
    service.pushSnapshot();
    return s;
  }

  @GetMapping("/{agentId}")
  public AgentStatusResponse.AgentStatus agent(@PathVariable String agentId) {
    try { return service.byId(agentId); }
    catch (NoSuchElementException ex) { throw new ResponseStatusException(HttpStatus.NOT_FOUND, ex.getMessage()); }
  }

  @GetMapping("/{agentId}/logs")
  public List<String> logs(@PathVariable String agentId) {
    try { return service.logs(agentId); }
    catch (NoSuchElementException ex) { throw new ResponseStatusException(HttpStatus.NOT_FOUND, ex.getMessage()); }
  }

  @GetMapping("/{agentId}/memory")
  public Map<String, Object> memory(@PathVariable String agentId) {
    try { return service.memory(agentId); }
    catch (NoSuchElementException ex) { throw new ResponseStatusException(HttpStatus.NOT_FOUND, ex.getMessage()); }
  }

  @PostMapping("/{agentId}/restart")
  public AgentStatusResponse.AgentStatus restart(@PathVariable String agentId) {
    try { return service.restart(agentId); }
    catch (NoSuchElementException ex) { throw new ResponseStatusException(HttpStatus.NOT_FOUND, ex.getMessage()); }
  }

  @PostMapping("/{agentId}/explain")
  public Map<String, Object> explain(@PathVariable String agentId) {
    try { return service.explain(agentId); }
    catch (NoSuchElementException ex) { throw new ResponseStatusException(HttpStatus.NOT_FOUND, ex.getMessage()); }
  }
}
