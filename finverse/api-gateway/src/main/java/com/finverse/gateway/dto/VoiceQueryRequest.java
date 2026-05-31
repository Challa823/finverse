package com.finverse.gateway.dto;

import java.time.Instant;

public record VoiceQueryRequest(
  String userId,
  String transcript,
  String sessionId,
  Instant timestamp
) {}
