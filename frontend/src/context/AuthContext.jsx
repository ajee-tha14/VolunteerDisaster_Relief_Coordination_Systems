import { createContext, useContext, useEffect, useState } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export function getDashboardPath(role) {
  switch (role) {
    case 'ADMIN':
      return '/admin/dashboard';
    case 'RELIEF_COORDINATOR':
      return '/coordinator/dashboard';
    case 'VOLUNTEER':
    default:
      return '/volunteer/dashboard';
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('rescuegrid_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('rescuegrid_token'));
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('rescuegrid_token')));

  useEffect(() => {
    let active = true;
    async function hydrate() {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const res = await api.get('/auth/me');
        if (active && res.data?.data) {
          setUser(res.data.data);
          localStorage.setItem('rescuegrid_user', JSON.stringify(res.data.data));
        }
      } catch {
        if (active) {
          localStorage.removeItem('rescuegrid_token');
          localStorage.removeItem('rescuegrid_user');
          setToken(null);
          setUser(null);
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    hydrate();
    return () => {
      active = false;
    };
  }, [token]);

  const loginSuccess = (authPayload) => {
    localStorage.setItem('rescuegrid_token', authPayload.token);
    localStorage.setItem('rescuegrid_user', JSON.stringify(authPayload.user));
    setToken(authPayload.token);
    setUser(authPayload.user);
  };

  const logout = () => {
    localStorage.removeItem('rescuegrid_token');
    localStorage.removeItem('rescuegrid_user');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, loginSuccess, logout, isAuthenticated: Boolean(token && user) }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
