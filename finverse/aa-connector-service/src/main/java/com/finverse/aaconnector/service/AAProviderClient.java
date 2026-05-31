package com.finverse.aaconnector.service;

import com.finverse.aaconnector.dto.AAConsentRequestDto;
import com.finverse.aaconnector.dto.AADataFetchRequestDto;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.Map;

@Service
public class AAProviderClient {
  private final RestTemplate restTemplate = new RestTemplate();
  private final String baseUrl;

  public AAProviderClient(@Value("${aa.provider.base-url}") String baseUrl) {
    this.baseUrl = baseUrl;
  }

  public Map<String, Object> requestConsent(AAConsentRequestDto request) {
    return restTemplate.postForObject(baseUrl + "/aa/consents/request", request, Map.class);
  }

  public Map<String, Object> approveConsent(String token) {
    return restTemplate.postForObject(baseUrl + "/aa/consents/" + token + "/approve", null, Map.class);
  }

  public Map<String, Object> fetchData(AADataFetchRequestDto request) {
    HttpHeaders headers = new HttpHeaders();
    headers.setContentType(MediaType.APPLICATION_JSON);
    HttpEntity<AADataFetchRequestDto> entity = new HttpEntity<>(request, headers);
    ResponseEntity<Map> response = restTemplate.exchange(baseUrl + "/aa/data/fetch", HttpMethod.POST, entity, Map.class);
    return response.getBody();
  }
}
