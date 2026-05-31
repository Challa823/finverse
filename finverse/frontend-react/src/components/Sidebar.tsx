import React from "react";
import { NavLink } from "react-router-dom";
import { routes } from "../routes/routeConfig";
import { useAuth } from "../auth/AuthContext";
import { normalizeRole } from "../auth/roleAccess";

export function Sidebar() {
  const { user } = useAuth();
  const role = normalizeRole(user?.role);
  const visibleRoutes = routes.filter((r) => r.allowedRoles.includes(role));

  return (
    <aside style={{ borderRight: "1px solid #1e293b", padding: 12 }}>
      {visibleRoutes.map((route) => (
        <NavLink
          key={route.key}
          to={route.path}
          style={({ isActive }) => ({
            display: "block",
            margin: "8px 0",
            padding: "10px 12px",
            borderRadius: 10,
            textDecoration: "none",
            fontSize: 13,
            color: isActive ? "#022c22" : "#7dd3fc",
            background: isActive ? "#5eead4" : "transparent",
            fontWeight: isActive ? 700 : 500
          })}
        >
          {route.label}
        </NavLink>
      ))}
    </aside>
  );
}

