package com.finverse.gateway.auth;

import com.finverse.gateway.config.JwtUtil;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
  private final JwtUtil jwtUtil;

  private static final Map<String, String> PASSWORDS = Map.of(
    "analyst", "finverse123",
    "exec", "finverse123",
    "ops", "finverse123",
    "retail", "finverse123",
    "business", "finverse123",
    "risk", "finverse123",
    "compliance", "finverse123",
    "admin", "finverse123"
  );

  private static final Map<String, String> ROLES = Map.of(
    "analyst", "ANALYST",
    "exec", "EXECUTIVE",
    "ops", "OPS",
    "retail", "RETAIL_CUSTOMER",
    "business", "BUSINESS_USER",
    "risk", "RISK_OFFICER",
    "compliance", "COMPLIANCE_OFFICER",
    "admin", "SYSTEM_ADMIN"
  );

  public AuthController(JwtUtil jwtUtil) { this.jwtUtil = jwtUtil; }

  @PostMapping("/login")
  public AuthResponse login(@RequestBody AuthRequest request) {
    if (request == null || !PASSWORDS.containsKey(request.username()) || !PASSWORDS.get(request.username()).equals(request.password())) {
      throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid credentials");
    }
    String role = ROLES.getOrDefault(request.username(), "ANALYST");
    String token = jwtUtil.token(request.username(), role);
    return new AuthResponse(token, request.username(), role);
  }
}
