package com.finverse.gateway.repository;

import com.finverse.gateway.entity.DecisionEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface DecisionRepository extends JpaRepository<DecisionEntity,Long> {
  List<DecisionEntity> findTop25ByOrderByCreatedAtDesc();
  long countByEventTypeIgnoreCase(String eventType);
}
