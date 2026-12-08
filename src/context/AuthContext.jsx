import React, { createContext, useContext, useEffect, useState } from "react";

// AuthContext: keeps the logged-in user and token in one place so the
// Header (login/logout) and the Login/Register pages share the same state.
const AuthContext = createContext();

const API = "http://localhost:5000/api/auth";

export function AuthProvider({ children }) {
  // Load any saved session from the browser
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("tantu_user")) || null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem("tantu_token") || "");

  // Save session whenever it changes
  useEffect(() => {
    if (user) localStorage.setItem("tantu_user", JSON.stringify(user));
    else localStorage.removeItem("tantu_user");
  }, [user]);
  useEffect(() => {
    if (token) localStorage.setItem("tantu_token", token);
    else localStorage.removeItem("tantu_token");
  }, [token]);

  // Register a new account
  const register = async (name, email, password) => {
    const res = await fetch(`${API}/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Registration failed.");
    setUser(data.user);
    setToken(data.token);
    return data;
  };

  // Log in
  const login = async (email, password) => {
    const res = await fetch(`${API}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Login failed.");
    setUser(data.user);
    setToken(data.token);
    return data;
  };

  // Log out
  const logout = () => {
    setUser(null);
    setToken("");
  };

  return (
    <AuthContext.Provider value={{ user, token, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);