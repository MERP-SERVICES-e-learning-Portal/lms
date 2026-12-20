import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authApi, UserProfile } from '@/lib/api';
import { getAuthToken, setAuthToken, silentRefresh } from '@/lib/http';
import { connectLmsSocket, disconnectLmsSocket } from '@/lib/socket';

interface AuthContextValue {
  user: UserProfile | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const useAuth = (): AuthContextValue => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const loadSession = useCallback(async () => {
    let token = getAuthToken();
    if (!token) {
      const ok = await silentRefresh();
      token = ok ? getAuthToken() : null;
    }
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const profile = await authApi.me();
      setUser(profile);
      connectLmsSocket();
    } catch {
      setAuthToken(null);
      setUser(null);
      disconnectLmsSocket();
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadSession();
    const onUnauthorized = () => {
      setUser(null);
      disconnectLmsSocket();
    };
    window.addEventListener('merp:unauthorized', onUnauthorized);
    return () => window.removeEventListener('merp:unauthorized', onUnauthorized);
  }, [loadSession]);

  const login = async (email: string, password: string) => {
    const res = await authApi.login(email, password);
    setAuthToken(res.accessToken);
    setUser(res.user);
    connectLmsSocket();
  };

  const logout = async () => {
    try {
      await authApi.logout();
    } catch {
      // ignore logout network errors
    } finally {
      setAuthToken(null);
      setUser(null);
      disconnectLmsSocket();
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
