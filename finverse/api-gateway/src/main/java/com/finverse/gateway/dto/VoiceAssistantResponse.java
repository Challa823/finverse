package com.finverse.gateway.dto;

import java.time.Instant;
import java.util.List;

public record VoiceAssistantResponse(
  String responseId,
  String transcript,
  String aiResponse,
  int confidence,
  List<String> involvedAgents,
  List<String> actionsSuggested,
  List<String> generatedInsights,
  Instant timestamp,
  String voiceAudioUrl
) {}
