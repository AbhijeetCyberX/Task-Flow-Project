import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { api, clearAccessToken, setAccessToken } from '../services/api.js';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const onUnauthorized = () => { setUser(null); setAccessToken(null); };
    window.addEventListener('taskflow:unauthorized', onUnauthorized);
    setChecking(false); // Tokens intentionally live only in memory; refresh requires signing in again.
    return () => window.removeEventListener('taskflow:unauthorized', onUnauthorized);
  }, []);

  async function login(email, password) {
    const result = await api('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
    setAccessToken(result.token);
    setUser(result.user);
    return result;
  }

  async function signup(name, email, password) {
    const result = await api('/auth/signup', { method: 'POST', body: JSON.stringify({ name, email, password }) });
    setAccessToken(result.token);
    setUser(result.user);
    return result;
  }

  function logout() { clearAccessToken(); setUser(null); }

  const value = useMemo(() => ({ user, checking, login, signup, logout }), [user, checking]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
