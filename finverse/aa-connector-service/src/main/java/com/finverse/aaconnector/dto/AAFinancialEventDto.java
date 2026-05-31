package com.finverse.aaconnector.dto;

import java.util.Map;

public record AAFinancialEventDto(
  String transactionId,
  String userId,
  String accountId,
  String timestamp,
  String type,
  String category,
  String merchant,
  double amount,
  String currency,
  String location,
  int riskScore,
  String channel,
  Map<String, Object> metadata
) {}
