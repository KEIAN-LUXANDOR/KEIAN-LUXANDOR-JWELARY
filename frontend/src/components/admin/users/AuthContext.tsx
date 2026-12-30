
'use client';

import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import type { AdminUser } from '@/lib/types/admin';
import * as authService from '@/lib/api/admin/auth';

export interface AuthContextValue {
  user: AdminUser | null;
  ready: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<AdminUser>;
  logout: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function checkSession() {
      try {
        const currentUser = await authService.currentUser();

        if (active) {
          setUser(currentUser);
          setError(null);
        }
      } catch (err) {
        if (active) {
          setUser(null);
          setError(
            err instanceof Error
              ? err.message
              : 'Unable to verify the admin session.',
          );
        }
      } finally {
        if (active) {
          setReady(true);
        }
      }
    }

    void checkSession();

    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    setError(null);

    const authenticatedUser = await authService.login(email, password);

    setUser(authenticatedUser);
    return authenticatedUser;
  }, []);

  const logout = useCallback(async () => {
    await authService.logout();

    setUser(null);
    setError(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      ready,
      error,
      login,
      logout,
    }),
    [user, ready, error, login, logout],
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
