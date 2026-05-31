package com.finverse.gateway.config;

import com.finverse.gateway.realtime.ActionWebSocketHub;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.socket.config.annotation.EnableWebSocket;
import org.springframework.web.socket.config.annotation.WebSocketConfigurer;
import org.springframework.web.socket.config.annotation.WebSocketHandlerRegistry;

@Configuration
@EnableWebSocket
public class ActionWebSocketConfig implements WebSocketConfigurer {
  private final ActionWebSocketHub hub;

  public ActionWebSocketConfig(ActionWebSocketHub hub) {
    this.hub = hub;
  }

  @Override
  public void registerWebSocketHandlers(WebSocketHandlerRegistry registry) {
    registry.addHandler(hub, "/ws/actions").setAllowedOrigins("http://localhost:5173");
  }
}
