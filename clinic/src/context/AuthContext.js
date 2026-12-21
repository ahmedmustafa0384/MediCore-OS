"use client";

import { createContext, useContext, useState, useEffect, useCallback } from "react";
import api from "@/api/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => {
    if (typeof window !== "undefined") {
      return sessionStorage.getItem("clinic_token");
    }
    return null;
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
    }
    setLoading(false);
  }, [token]);

  const login = useCallback(async (credentials) => {
    const res = await api.post("/auth/login", credentials);
    const { accessToken, user: userData } = res.data;
    sessionStorage.setItem("clinic_token", accessToken);
    setToken(accessToken);
    setUser(userData);
    api.defaults.headers.common["Authorization"] = `Bearer ${accessToken}`;
    return userData;
  }, []);

  const logout = useCallback(() => {
    sessionStorage.removeItem("clinic_token");
    setToken(null);
    setUser(null);
    delete api.defaults.headers.common["Authorization"];
  }, []);

  const refresh = useCallback(async () => {
    const refreshToken = sessionStorage.getItem("clinic_refresh_token");
    if (!refreshToken) throw new Error("No refresh token");
    const res = await api.post("/auth/refresh", { refreshToken });
    const { accessToken } = res.data;
    sessionStorage.setItem("clinic_token", accessToken);
    setToken(accessToken);
    api.defaults.headers.common["Authorization"] = `Bearer ${accessToken}`;
    return accessToken;
  }, []);

  const value = {
    user,
    token,
    loading,
    login,
    logout,
    refresh,
    isAuthenticated: !!token,
    hasRole: (role) => user && user.role === role,
    hasAnyRole: (roles) => user && roles.includes(user.role),
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}