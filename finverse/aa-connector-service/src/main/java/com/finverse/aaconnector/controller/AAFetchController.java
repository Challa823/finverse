package com.finverse.aaconnector.controller;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.finverse.aaconnector.dto.AADataFetchRequestDto;
import com.finverse.aaconnector.dto.AAFinancialEventDto;
import com.finverse.aaconnector.service.AAProviderClient;
import com.finverse.aaconnector.service.FinancialDataNormalizer;
import com.finverse.aaconnector.service.KafkaPublisher;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/aa/fetch")
public class AAFetchController {
  private final AAProviderClient providerClient;
  private final FinancialDataNormalizer normalizer;
  private final KafkaPublisher kafkaPublisher;
  private final ObjectMapper mapper = new ObjectMapper();

  public AAFetchController(AAProviderClient providerClient, FinancialDataNormalizer normalizer, KafkaPublisher kafkaPublisher) {
    this.providerClient = providerClient;
    this.normalizer = normalizer;
    this.kafkaPublisher = kafkaPublisher;
  }

  @GetMapping("/healthz")
  public Map<String, String> health() {
    return Map.of("status", "UP", "service", "aa-connector-service");
  }

  @PostMapping("/data")
  public Map<String, Object> fetchAndPublish(@Valid @RequestBody AADataFetchRequestDto request) throws JsonProcessingException {
    Map<String, Object> data = providerClient.fetchData(request);
    List<Map<String, Object>> raw = (List<Map<String, Object>>) data.getOrDefault("transactions", List.of());
    List<AAFinancialEventDto> normalized = normalizer.normalizeTransactions(raw);
    for (AAFinancialEventDto event : normalized) {
      kafkaPublisher.publish("financial-data-events", mapper.writeValueAsString(event));
      if ("FRAUD".equalsIgnoreCase(event.category()) || event.riskScore() > 85) {
        kafkaPublisher.publish("fraud-events", mapper.writeValueAsString(event));
      }
      if ("INVESTMENT".equalsIgnoreCase(event.category())) {
        kafkaPublisher.publish("investment-events", mapper.writeValueAsString(event));
      }
      if ("SALARY".equalsIgnoreCase(event.category())) {
        kafkaPublisher.publish("salary-events", mapper.writeValueAsString(event));
      }
    }
    return Map.of(
      "sessionId", data.get("sessionId"),
      "userId", data.get("userId"),
      "publishedEvents", normalized.size(),
      "balances", data.get("balances"),
      "accounts", data.get("accounts")
    );
  }
}
