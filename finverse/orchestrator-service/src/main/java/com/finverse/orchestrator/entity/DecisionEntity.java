package com.finverse.orchestrator.entity;
import jakarta.persistence.*;
import java.time.Instant;
@Entity @Table(name="decisions")
public class DecisionEntity {
  @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
  private String eventType; private String correlationId; @Column(length=4000) private String decision;
  private Instant createdAt = Instant.now();
  public Long getId(){return id;} public String getEventType(){return eventType;} public void setEventType(String v){eventType=v;}
  public String getCorrelationId(){return correlationId;} public void setCorrelationId(String v){correlationId=v;}
  public String getDecision(){return decision;} public void setDecision(String v){decision=v;}
  public Instant getCreatedAt(){return createdAt;}
}
