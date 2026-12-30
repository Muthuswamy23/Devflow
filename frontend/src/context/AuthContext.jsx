import { useState } from "react";
import api from "../services/api";
import { AuthContext } from "./authStore";

const getStoredToken = () =>
  localStorage.getItem("token") ||
  sessionStorage.getItem("token");

export function AuthProvider({ children }) {
  const [token, setToken] = useState(getStoredToken);

  async function login(email, password, rememberMe = false) {
    const response = await api.post("/auth/login", {
      email,
      password,
    });

    const receivedToken = response.data.token;

  
    localStorage.removeItem("token");
    sessionStorage.removeItem("token");

    const storage = rememberMe ? localStorage : sessionStorage;
    storage.setItem("token", receivedToken);

    setToken(receivedToken);

    return response.data;
  }

  async function logout() {
    try {
      if (getStoredToken()) {
        await api.post("/auth/logout");
      }
    } catch (error) {
      console.error("Backend logout failed:", error);
    } finally {
      localStorage.removeItem("token");
      sessionStorage.removeItem("token");
      setToken(null);
    }
  }

  return (
    <AuthContext.Provider
      value={{
        token,
        isAuthenticated: Boolean(token),
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
