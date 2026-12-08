import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api } from "./api.js";

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);
export const homeFor = (user) => (user.role === "Staff" ? "/sales" : "/dashboard");

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api("GET", "/api/auth/me")
      .then((r) => setUser(r.user))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  const login = useCallback(async (username, password) => {
    const { user } = await api("POST", "/api/auth/login", { username, password });
    setUser(user);
    return user;
  }, []);

  const setup = useCallback(async (data) => {
    const { user } = await api("POST", "/api/auth/setup", data);
    setUser(user);
    return user;
  }, []);

  const logout = useCallback(async () => {
    try {
      await api("POST", "/api/auth/logout");
    } catch {
      /* leave anyway */
    }
    setUser(null);
  }, []);

  return <AuthContext.Provider value={{ user, loading, login, setup, logout }}>{children}</AuthContext.Provider>;
}
