package com.finverse.gateway.config;

import com.finverse.gateway.realtime.FraudWebSocketHub;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.socket.config.annotation.EnableWebSocket;
import org.springframework.web.socket.config.annotation.WebSocketConfigurer;
import org.springframework.web.socket.config.annotation.WebSocketHandlerRegistry;

@Configuration
@EnableWebSocket
public class FraudWebSocketConfig implements WebSocketConfigurer {
  private final FraudWebSocketHub hub;

  public FraudWebSocketConfig(FraudWebSocketHub hub) {
    this.hub = hub;
  }

  @Override
  public void registerWebSocketHandlers(WebSocketHandlerRegistry registry) {
    registry.addHandler(hub, "/ws/fraud").setAllowedOrigins("http://localhost:5173");
  }
}
