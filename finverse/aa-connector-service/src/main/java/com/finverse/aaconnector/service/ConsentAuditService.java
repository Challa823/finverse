package com.finverse.aaconnector.service;

import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class ConsentAuditService {
  private final Map<String, Map<String, Object>> auditStore = new ConcurrentHashMap<>();

  public void record(String consentToken, String action, Map<String, Object> context) {
    auditStore.put(consentToken + ":" + action, Map.of(
      "consentToken", consentToken,
      "action", action,
      "timestamp", Instant.now().toString(),
      "context", context
    ));
  }

  public Map<String, Map<String, Object>> all() {
    return auditStore;
  }
}
