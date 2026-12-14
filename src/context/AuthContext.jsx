import React, { createContext, useContext, useEffect, useState } from "react";
import { API_BASE } from "../services/api";

// AuthContext: keeps the logged-in user and token in one place.
const AuthContext = createContext();

const API = `${API_BASE}/auth`;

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
  const register = async (name, email, password, phone) => {
    const res = await fetch(`${API}/register.php`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password, phone }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Registration failed.");
    // Save the session now, so code that runs right after register (for
    // example adding the chosen garment) already sends the new token.
    if (data.token) localStorage.setItem("tantu_token", data.token);
    if (data.user) localStorage.setItem("tantu_user", JSON.stringify(data.user));
    setUser(data.user);
    setToken(data.token);
    return data;
  };

  // Log in
  const login = async (email, password) => {
    const res = await fetch(`${API}/login.php`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Login failed.");
    // Save the session now, so code that runs right after login (for
    // example adding the chosen garment) already sends the new token.
    if (data.token) localStorage.setItem("tantu_token", data.token);
    if (data.user) localStorage.setItem("tantu_user", JSON.stringify(data.user));
    setUser(data.user);
    setToken(data.token);
    return data;
  };

  // Re-read the signed-in user from the server (used after a profile edit).
  const refreshUser = async () => {
    if (!token) return null;
    try {
      const res = await fetch(`${API}/me`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) return null;
      setUser(data.user);
      return data.user;
    } catch {
      return null;
    }
  };

  const updateUser = (patch) => {
    setUser((previous) => (previous ? { ...previous, ...patch } : previous));
  };

  // Log out. The server session is revoked as well, so the token cannot be
  // reused after logging out.
  const logout = async () => {
    if (token) {
      try {
        await fetch(`${API}/logout`, {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
        });
      } catch {
        // Local logout still proceeds if the server is unreachable.
      }
    }
    // Remove the session first, then the React state. The cart provider sees
    // the empty token and clears this customer's cart from the browser only.
    localStorage.removeItem("tantu_token");
    localStorage.removeItem("tantu_user");
    setUser(null);
    setToken("");
  };

  return (
    <AuthContext.Provider
      value={{ user, token, login, register, logout, refreshUser, updateUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);