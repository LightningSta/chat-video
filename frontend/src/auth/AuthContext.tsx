import { createContext, ReactNode, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../api';
import { clearToken, getStoredUser, getToken, setStoredUser, setToken } from '../api/http';
import type { LoginRequest, RegisterRequest, User } from '../types';

type AuthContextValue = {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (data: LoginRequest) => Promise<void>;
  register: (data: RegisterRequest) => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => getStoredUser<User>());
  const [token, setTokenState] = useState<string | null>(() => getToken());
  const [isLoading, setIsLoading] = useState(Boolean(getToken()));

  useEffect(() => {
    let isMounted = true;

    async function loadProfile() {
      if (!token) {
        setIsLoading(false);
        return;
      }

      try {
        const profile = await api.me();
        if (!isMounted) return;
        setUser(profile);
        setStoredUser(profile);
      } catch {
        if (!isMounted) return;
        clearToken();
        setUser(null);
        setTokenState(null);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    loadProfile();

    return () => {
      isMounted = false;
    };
  }, [token]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      isLoading,
      isAuthenticated: Boolean(token && user),
      async login(data) {
        const response = await api.login(data);
        setToken(response.token);
        setStoredUser(response.user);
        setTokenState(response.token);
        setUser(response.user);
      },
      async register(data) {
        const response = await api.register(data);
        setToken(response.token);
        setStoredUser(response.user);
        setTokenState(response.token);
        setUser(response.user);
      },
      logout() {
        clearToken();
        setTokenState(null);
        setUser(null);
      }
    }),
    [isLoading, token, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }

  return context;
}
