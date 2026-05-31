package com.finverse.gateway.controller;

import com.finverse.gateway.dto.VoiceAssistantResponse;
import com.finverse.gateway.dto.VoiceQueryRequest;
import com.finverse.gateway.service.VoiceAssistantService;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/voice")
public class VoiceAssistantController {
  private final VoiceAssistantService service;

  public VoiceAssistantController(VoiceAssistantService service) {
    this.service = service;
  }

  @PostMapping("/query")
  public VoiceAssistantResponse query(@RequestBody VoiceQueryRequest request) {
    VoiceQueryRequest normalized = new VoiceQueryRequest(
      request.userId() == null ? "user-salaried-001" : request.userId(),
      request.transcript(),
      request.sessionId() == null ? "voice-session-default" : request.sessionId(),
      request.timestamp() == null ? Instant.now() : request.timestamp()
    );
    return service.query(normalized);
  }

  @GetMapping("/history")
  public List<VoiceAssistantResponse> history(@RequestParam(defaultValue = "voice-session-default") String sessionId) {
    return service.history(sessionId);
  }

  @PostMapping("/explain-decision")
  public Map<String, Object> explainDecision(@RequestParam(defaultValue = "voice-session-default") String sessionId) {
    return service.explainDecision(sessionId);
  }

  @PostMapping("/generate-action-plan")
  public Map<String, Object> actionPlan(@RequestParam(defaultValue = "user-salaried-001") String userId) {
    return service.generateActionPlan(userId);
  }
}
