package com.finverse.aaconnector.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.finverse.aaconnector.dto.AAFinancialEventDto;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@Service
public class FinancialDataNormalizer {
  private final ObjectMapper mapper = new ObjectMapper();

  public List<AAFinancialEventDto> normalizeTransactions(List<Map<String, Object>> transactions) {
    List<AAFinancialEventDto> output = new ArrayList<>();
    for (Map<String, Object> t : transactions) {
      output.add(new AAFinancialEventDto(
        String.valueOf(t.get("transactionId")),
        String.valueOf(t.get("userId")),
        String.valueOf(t.get("accountId")),
        String.valueOf(t.get("timestamp")),
        String.valueOf(t.get("type")),
        String.valueOf(t.get("category")),
        String.valueOf(t.get("merchant")),
        Double.parseDouble(String.valueOf(t.get("amount"))),
        String.valueOf(t.getOrDefault("currency", "INR")),
        String.valueOf(t.getOrDefault("location", "NA")),
        Integer.parseInt(String.valueOf(t.getOrDefault("riskScore", 0))),
        String.valueOf(t.getOrDefault("channel", "UPI")),
        mapper.convertValue(t.get("metadata"), Map.class)
      ));
    }
    return output;
  }
}
