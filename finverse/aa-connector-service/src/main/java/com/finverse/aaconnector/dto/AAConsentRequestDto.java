package com.finverse.aaconnector.dto;

import jakarta.validation.constraints.NotBlank;

public record AAConsentRequestDto(
  @NotBlank String userId,
  String purpose,
  Integer durationDays
) {}
