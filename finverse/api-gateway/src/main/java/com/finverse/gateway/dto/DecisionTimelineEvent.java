package com.finverse.gateway.dto;

import java.time.Instant;

public record DecisionTimelineEvent(
  String id,
  String eventType,
  String title,
  String agent,
  String decision,
  String reason,
  String impact,
  String riskLevel,
  int confidence,
  String status,
  String auditId,
  Instant timestamp
) {}
