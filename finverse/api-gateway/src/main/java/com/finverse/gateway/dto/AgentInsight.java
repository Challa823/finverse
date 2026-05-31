package com.finverse.gateway.dto;

public record AgentInsight(
  String agent,
  String insight,
  int confidence,
  String severity
) {}
