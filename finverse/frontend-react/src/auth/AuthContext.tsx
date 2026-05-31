import React from "react";
import { createContext, useContext, useMemo, useState } from "react";

type User = { username: string; role: string };

type AuthContextType = {
  token: string | null;
  user: User | null;
  login: (token: string, user: User) => void;
  logout: () => void;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem("finverse_token"));
  const [user, setUser] = useState<User | null>(() => {
    const raw = localStorage.getItem("finverse_user");
    return raw ? JSON.parse(raw) as User : null;
  });

  const value = useMemo<AuthContextType>(() => ({
    token,
    user,
    login: (nextToken, nextUser) => {
      setToken(nextToken);
      setUser(nextUser);
      localStorage.setItem("finverse_token", nextToken);
      localStorage.setItem("finverse_user", JSON.stringify(nextUser));
    },
    logout: () => {
      setToken(null);
      setUser(null);
      localStorage.removeItem("finverse_token");
      localStorage.removeItem("finverse_user");
    }
  }), [token, user]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

