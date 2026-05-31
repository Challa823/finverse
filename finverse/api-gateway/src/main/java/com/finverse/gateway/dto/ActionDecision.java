package com.finverse.gateway.dto;

import java.time.Instant;

public record ActionDecision(
  String id,
  String eventType,
  String title,
  String status,
  String riskLevel,
  int confidence,
  String agent,
  String action,
  String reason,
  String nextStep,
  Instant timestamp,
  String auditId,
  boolean requiresApproval
) {}
