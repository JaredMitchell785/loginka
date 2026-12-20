import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../api/services.js';
import { TOKEN_KEY } from '../api/http.js';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(!!sessionStorage.getItem(TOKEN_KEY));

  useEffect(() => {
    if (!sessionStorage.getItem(TOKEN_KEY)) return;
    api.me().then(setUser).catch(() => sessionStorage.removeItem(TOKEN_KEY)).finally(() => setLoading(false));
  }, []);

  const login = useCallback(async (credentials) => {
    const { token, usuario } = await api.login(credentials);
    sessionStorage.setItem(TOKEN_KEY, token);
    setUser(usuario);
    return usuario;
  }, []);

  const logout = useCallback(() => {
    sessionStorage.removeItem(TOKEN_KEY);
    setUser(null);
  }, []);

  const value = useMemo(() => ({ user, loading, login, logout }), [user, loading, login, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
