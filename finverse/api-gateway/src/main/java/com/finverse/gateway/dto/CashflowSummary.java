package com.finverse.gateway.dto;

public record CashflowSummary(
  double income,
  double expenses,
  double savings,
  double availableBalance
) {}
