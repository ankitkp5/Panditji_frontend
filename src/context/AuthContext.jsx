import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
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
  const navigate = useNavigate();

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

  /** Profile/email badalne par stored user update karo */
  const updateUser = useCallback((patch) => {
    setUser((u) => {
      const next = { ...u, ...patch };
      localStorage.setItem('pj_user', JSON.stringify(next));
      return next;
    });
  }, []);

  // Token ka time khatam hote hi apne aap logout karke login page par bhejo
  useEffect(() => {
    if (!user) return undefined;
    const expireNow = () => {
      logout();
      navigate('/login?expired=1', { replace: true });
    };
    const check = () => {
      const exp = new Date(localStorage.getItem('pj_expires') || 0);
      if (!(exp > new Date())) return expireNow();
      return undefined;
    };
    const exp = new Date(localStorage.getItem('pj_expires') || 0);
    const ms = exp - new Date();
    if (!(ms > 0)) { expireNow(); return undefined; }
    const id = setTimeout(expireNow, Math.min(ms, 2 ** 31 - 1));
    // Phone/laptop sleep me timer ruk jata hai, isliye wapas aane par bhi check karo
    document.addEventListener('visibilitychange', check);
    return () => { clearTimeout(id); document.removeEventListener('visibilitychange', check); };
  }, [user, logout, navigate]);

  return <AuthContext.Provider value={{ user, login, register, logout, updateUser }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
