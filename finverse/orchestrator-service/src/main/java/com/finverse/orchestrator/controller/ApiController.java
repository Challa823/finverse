package com.finverse.orchestrator.controller;
import com.finverse.orchestrator.dto.*;
import com.finverse.orchestrator.service.DecisionService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;
import java.util.Map;
@RestController @RequestMapping("/api")
public class ApiController {
  private final DecisionService service;
  public ApiController(DecisionService service){this.service=service;}
  @GetMapping("/healthz") public Map<String,String> health(){ return Map.of("service","orchestrator-service","status","UP"); }
  @PostMapping("/decisions") public DecisionResponse decide(@Valid @RequestBody DecisionRequest request){ return service.process(request); }
}
