package com.finverse.gateway.config;

import com.finverse.gateway.realtime.ExecutiveWebSocketHub;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.socket.config.annotation.EnableWebSocket;
import org.springframework.web.socket.config.annotation.WebSocketConfigurer;
import org.springframework.web.socket.config.annotation.WebSocketHandlerRegistry;

@Configuration
@EnableWebSocket
public class ExecutiveWebSocketConfig implements WebSocketConfigurer {
  private final ExecutiveWebSocketHub hub;
  public ExecutiveWebSocketConfig(ExecutiveWebSocketHub hub) { this.hub = hub; }
  @Override
  public void registerWebSocketHandlers(WebSocketHandlerRegistry registry) {
    registry.addHandler(hub, "/ws/executive").setAllowedOrigins("http://localhost:5173");
  }
}
