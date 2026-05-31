package com.finverse.aaconnector.dto;

import jakarta.validation.constraints.NotBlank;

public record AADataFetchRequestDto(
  @NotBlank String consentToken,
  @NotBlank String userId
) {}
