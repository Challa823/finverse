package com.finverse.gateway.config;

import com.finverse.gateway.realtime.DecisionTimelineWebSocketHub;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.socket.config.annotation.EnableWebSocket;
import org.springframework.web.socket.config.annotation.WebSocketConfigurer;
import org.springframework.web.socket.config.annotation.WebSocketHandlerRegistry;

@Configuration
@EnableWebSocket
public class DecisionTimelineWebSocketConfig implements WebSocketConfigurer {
  private final DecisionTimelineWebSocketHub hub;

  public DecisionTimelineWebSocketConfig(DecisionTimelineWebSocketHub hub) {
    this.hub = hub;
  }

  @Override
  public void registerWebSocketHandlers(WebSocketHandlerRegistry registry) {
    registry.addHandler(hub, "/ws/decision-timeline").setAllowedOrigins("http://localhost:5173");
  }
}
