import { createContext, useContext, useState, useCallback } from 'react';
import { authApi } from '../api/authApi';

const AuthContext = createContext(null);

function readStoredUser() {
  try {
    const raw = localStorage.getItem('pj_user');
    const expires = localStorage.getItem('pj_expires');
    if (!raw || !expires || new Date(expires) < new Date()) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

/** Login state poori app me: user, login(), register(), logout() */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(readStoredUser);

  const saveSession = useCallback((res) => {
    localStorage.setItem('pj_token', res.token);
    localStorage.setItem('pj_expires', res.expiresAt);
    localStorage.setItem('pj_user', JSON.stringify(res.user));
    setUser(res.user);
    return res.user;
  }, []);

  const login = useCallback(async (phoneOrEmail, password) => saveSession(await authApi.login(phoneOrEmail, password)), [saveSession]);
  const register = useCallback(async (data) => saveSession(await authApi.register(data)), [saveSession]);

  const logout = useCallback(() => {
    localStorage.removeItem('pj_token');
    localStorage.removeItem('pj_expires');
    localStorage.removeItem('pj_user');
    setUser(null);
  }, []);

  return <AuthContext.Provider value={{ user, login, register, logout }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
