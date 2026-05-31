package com.finverse.gateway.dto;

import java.time.Instant;

public record FraudDecision(
  String id,
  String transactionId,
  Instant timestamp,
  String merchant,
  double amount,
  String currency,
  String channel,
  String location,
  String fraudType,
  String riskLevel,
  int fraudScore,
  int confidence,
  String agent,
  String decision,
  String reason,
  String actionTaken,
  String status,
  String auditId
) {}
