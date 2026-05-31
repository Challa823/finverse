package com.finverse.aaconnector.service;

import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;

@Service
public class KafkaPublisher {
  private final KafkaTemplate<String, String> kafkaTemplate;

  public KafkaPublisher(KafkaTemplate<String, String> kafkaTemplate) {
    this.kafkaTemplate = kafkaTemplate;
  }

  public void publish(String topic, String payload) {
    kafkaTemplate.send(topic, payload);
  }
}
