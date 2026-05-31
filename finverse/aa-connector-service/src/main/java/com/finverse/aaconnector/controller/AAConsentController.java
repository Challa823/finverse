package com.finverse.aaconnector.controller;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.finverse.aaconnector.dto.AAConsentRequestDto;
import com.finverse.aaconnector.service.AAProviderClient;
import com.finverse.aaconnector.service.ConsentAuditService;
import com.finverse.aaconnector.service.KafkaPublisher;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/aa/consents")
public class AAConsentController {
  private final AAProviderClient providerClient;
  private final ConsentAuditService consentAuditService;
  private final KafkaPublisher kafkaPublisher;
  private final ObjectMapper mapper = new ObjectMapper();

  public AAConsentController(AAProviderClient providerClient, ConsentAuditService consentAuditService, KafkaPublisher kafkaPublisher) {
    this.providerClient = providerClient;
    this.consentAuditService = consentAuditService;
    this.kafkaPublisher = kafkaPublisher;
  }

  @PostMapping("/request")
  public Map<String, Object> requestConsent(@Valid @RequestBody AAConsentRequestDto request) throws JsonProcessingException {
    Map<String, Object> response = providerClient.requestConsent(request);
    String token = String.valueOf(response.get("consentToken"));
    consentAuditService.record(token, "REQUESTED", response);
    kafkaPublisher.publish("consent-events", mapper.writeValueAsString(response));
    return response;
  }

  @PostMapping("/{token}/approve")
  public Map<String, Object> approveConsent(@PathVariable String token) throws JsonProcessingException {
    Map<String, Object> response = providerClient.approveConsent(token);
    consentAuditService.record(token, "APPROVED", response);
    kafkaPublisher.publish("consent-events", mapper.writeValueAsString(response));
    return response;
  }

  @GetMapping("/audit")
  public Map<String, Map<String, Object>> audits() {
    return consentAuditService.all();
  }
}
