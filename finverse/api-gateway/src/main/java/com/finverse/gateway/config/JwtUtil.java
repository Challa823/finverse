package com.finverse.gateway.config;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;
import java.util.Map;

@Component
public class JwtUtil {
  @Value("${security.jwt.secret}")
  private String secret;

  private SecretKey key() {
    return Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
  }

  public String token(String username, String role) {
    return Jwts.builder()
      .subject(username)
      .claims(Map.of("role", role))
      .issuedAt(new Date())
      .expiration(new Date(System.currentTimeMillis() + 86_400_000))
      .signWith(key())
      .compact();
  }

  public Claims parse(String token) {
    return Jwts.parser().verifyWith(key()).build().parseSignedClaims(token).getPayload();
  }

  public boolean isValid(String token) {
    try {
      Date exp = parse(token).getExpiration();
      return exp != null && exp.after(new Date());
    } catch (Exception ignored) {
      return false;
    }
  }
}
