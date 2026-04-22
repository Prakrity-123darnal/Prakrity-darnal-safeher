/**
 * Provides shared authentication state for the frontend application.
 * User details and the JSON Web Token are persisted in localStorage so
 * the session can be restored after a browser refresh.
 */
import { createContext, useEffect, useMemo, useState } from "react";

const TOKEN_KEY = "safeher_token";
const USER_KEY = "safeher_user";

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);

  // Restores the persisted session when the application is first loaded.
  useEffect(() => {
    const storedToken = localStorage.getItem(TOKEN_KEY);
    const storedUser = localStorage.getItem(USER_KEY);
    if (storedToken) setToken(storedToken);
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch {
        setUser(null);
      }
    }
  }, []);

  /**
   * Stores the authenticated user and token after a successful login.
   */
  const login = (payload) => {
    const u = payload?.user ?? null;
    const t = payload?.token ?? null;
    setUser(u);
    setToken(t);
    if (t) localStorage.setItem(TOKEN_KEY, t);
    if (u) localStorage.setItem(USER_KEY, JSON.stringify(u));
  };

  /**
   * Clears the authenticated session from both state and localStorage.
   */
  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  };

  /**
   * Updates the stored user payload without replacing the active token.
   */
  const updateUser = (nextUser) => {
    setUser(nextUser ?? null);
    if (nextUser) localStorage.setItem(USER_KEY, JSON.stringify(nextUser));
    else localStorage.removeItem(USER_KEY);
  };

  const value = useMemo(
    () => ({
      user,
      token,
      isAuthenticated: Boolean(user && token),
      login,
      updateUser,
      logout,
    }),
    [user, token]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
