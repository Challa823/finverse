package com.finverse.gateway.dto;

public record FinancialDistribution(
  String category,
  double amount,
  double percentage
) {}
