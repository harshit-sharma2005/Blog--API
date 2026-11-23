import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authApi } from '../api/auth';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('inkwell_token'));
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('inkwell_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  // If we already have token and cached user, don't block initial render
  const [loading, setLoading] = useState(() => {
    const hasToken = !!localStorage.getItem('inkwell_token');
    const hasUser = !!localStorage.getItem('inkwell_user');
    return hasToken && !hasUser;
  });

  /**
   * Restore session on initial mount by validating token with /api/users/me.
   */
  useEffect(() => {
    const restoreSession = async () => {
      const savedToken = localStorage.getItem('inkwell_token');
      if (!savedToken) {
        setLoading(false);
        return;
      }
      try {
        const userData = await authApi.getCurrentUser();
        setUser(userData);
        setToken(savedToken);
        localStorage.setItem('inkwell_user', JSON.stringify(userData));
      } catch (err) {
        // Only clear session if token is truly rejected (401 Unauthorized)
        if (err.response?.status === 401) {
          localStorage.removeItem('inkwell_token');
          localStorage.removeItem('inkwell_user');
          setToken(null);
          setUser(null);
        }
      } finally {
        setLoading(false);
      }
    };
    restoreSession();
  }, []);

  const login = useCallback(async (credentials) => {
    const { accessToken } = await authApi.login(credentials);
    localStorage.setItem('inkwell_token', accessToken);
    setToken(accessToken);

    // Fetch current user info (includes roles)
    const userData = await authApi.getCurrentUser();
    localStorage.setItem('inkwell_user', JSON.stringify(userData));
    setUser(userData);
    return userData;
  }, []);

  const register = useCallback(async (data) => {
    const response = await authApi.register(data);
    return response;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('inkwell_token');
    localStorage.removeItem('inkwell_user');
    setToken(null);
    setUser(null);
  }, []);

  const isAdmin = user?.roles?.includes('ROLE_ADMIN') ?? false;
  const isAuthenticated = !!user && !!token;

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated,
        isAdmin,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export default AuthContext;
