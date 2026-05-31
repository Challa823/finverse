package com.finverse.gateway.config;

import com.finverse.gateway.realtime.AgentsWebSocketHub;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.socket.config.annotation.EnableWebSocket;
import org.springframework.web.socket.config.annotation.WebSocketConfigurer;
import org.springframework.web.socket.config.annotation.WebSocketHandlerRegistry;

@Configuration
@EnableWebSocket
public class AgentsWebSocketConfig implements WebSocketConfigurer {
  private final AgentsWebSocketHub hub;
  public AgentsWebSocketConfig(AgentsWebSocketHub hub) { this.hub = hub; }
  @Override
  public void registerWebSocketHandlers(WebSocketHandlerRegistry registry) {
    registry.addHandler(hub, "/ws/agents").setAllowedOrigins("http://localhost:5173");
  }
}
