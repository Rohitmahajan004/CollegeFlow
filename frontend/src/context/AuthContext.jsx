// src/context/AuthContext.jsx
// Auth Context for CollegeFlow
// - Stores access token in localStorage under "token"
// - Loads user on app startup using GET /auth/me
// - login() uses /auth/token
// - logout() clears token & user
// - Provides user, loading, login, logout, isRole

import React, { createContext, useContext, useEffect, useState } from "react";
import { authService } from "../services/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const TOKEN_KEY = "token";

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true); // Initial load

  // On app startup, try fetching current user if token exists
  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem(TOKEN_KEY);
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const data = await authService.getCurrentUser();
        setUser(data);
      } catch (err) {
        console.error("Auth init failed:", err?.response?.data || err);
        localStorage.removeItem(TOKEN_KEY);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    initAuth();
  }, []);

  // Login → store token and load user
  const login = async (username, password) => {
    const tokenData = await authService.login(username, password);
    localStorage.setItem(TOKEN_KEY, tokenData.access_token);

    // Fetch user after login
    const u = await authService.getCurrentUser();
    setUser(u);
    return u;
  };

  // Logout → clear token + user
  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);

    // Optional: redirect here or let caller handle
    if (window.location.pathname !== "/login") {
      window.location.href = "/login";
    }
  };

  // Utility: check role easily
  const isRole = (roleName) => {
    return user?.role?.toLowerCase() === roleName.toLowerCase();
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, isRole }}>
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook
export const useAuth = () => useContext(AuthContext);
