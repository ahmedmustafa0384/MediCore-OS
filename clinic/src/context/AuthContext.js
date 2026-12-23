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
  const [refreshToken, setRefreshToken] = useState(() => {
    if (typeof window !== "undefined") {
      return sessionStorage.getItem("clinic_refresh_token");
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

  useEffect(() => {
    const handleSessionExpired = () => {
      sessionStorage.removeItem("clinic_token");
      sessionStorage.removeItem("clinic_refresh_token");
      setToken(null);
      setRefreshToken(null);
      setUser(null);
      delete api.defaults.headers.common["Authorization"];
    };
    if (typeof window !== "undefined") {
      window.addEventListener("clinic:session-expired", handleSessionExpired);
      return () => window.removeEventListener("clinic:session-expired", handleSessionExpired);
    }
  }, []);

  const login = useCallback(async (credentials) => {
    const res = await api.post("/user/login", credentials);
    const { accessToken, refreshToken: refToken, user: userData } = res.data;
    sessionStorage.setItem("clinic_token", accessToken);
    if (refToken) {
      sessionStorage.setItem("clinic_refresh_token", refToken);
      setRefreshToken(refToken);
    }
    setToken(accessToken);
    setUser(userData);
    api.defaults.headers.common["Authorization"] = `Bearer ${accessToken}`;
    return userData;
  }, []);

  const logout = useCallback(async () => {
    try {
      const refToken = sessionStorage.getItem("clinic_refresh_token");
      if (refToken) {
        await api.post("/user/logout", { refreshToken: refToken });
      }
    } catch (e) {
      // ignore logout errors
    }
    sessionStorage.removeItem("clinic_token");
    sessionStorage.removeItem("clinic_refresh_token");
    setToken(null);
    setRefreshToken(null);
    setUser(null);
    delete api.defaults.headers.common["Authorization"];
  }, []);

  const refresh = useCallback(async () => {
    const refToken = sessionStorage.getItem("clinic_refresh_token");
    if (!refToken) throw new Error("No refresh token");
    const res = await api.post("/user/refresh", { refreshToken: refToken });
    const { accessToken, refreshToken: newRefToken } = res.data;
    sessionStorage.setItem("clinic_token", accessToken);
    if (newRefToken) {
      sessionStorage.setItem("clinic_refresh_token", newRefToken);
      setRefreshToken(newRefToken);
    }
    setToken(accessToken);
    api.defaults.headers.common["Authorization"] = `Bearer ${accessToken}`;
    return accessToken;
  }, []);

  const value = {
    user,
    token,
    refreshToken,
    loading,
    login,
    logout,
    refresh,
    isAuthenticated: !!token,
    hasRole: (role) => user && user.role?.toLowerCase() === role.toLowerCase(),
    hasAnyRole: (roles) => user && roles.map(r => r.toLowerCase()).includes(user.role?.toLowerCase()),
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}