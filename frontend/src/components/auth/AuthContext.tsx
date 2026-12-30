'use client';

import { createContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import usePersistentState from '@/lib/hooks/usePersistentState';
import * as authService from '@/lib/api/auth';
import { isApiEnabled } from '@/lib/api/client';
import type { Customer, LoginInput, RegisterInput } from '@/lib/types/auth';

export interface AuthContextValue {
  customer: Customer | null;
  ready: boolean; // false until the sign-in state is known
  login: (input: LoginInput) => Promise<Customer>;
  register: (input: RegisterInput) => Promise<Customer>;
  logout: () => Promise<void>;
  updateCustomer: (customer: Customer) => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

/**
 * Who is signed in.
 * Backend mode (NEXT_PUBLIC_CUSTOMER_API=true): asked from the server on load (GET /api/account/auth/session);
 * the sign-in itself is an httpOnly cookie the browser can't read or change.
 * Demo mode: kept in this browser's localStorage ("kl.session") — not secure, never ship it.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [demoCustomer, setDemoCustomer, demoReady] = usePersistentState<Customer | null>('kl.session', null);
  const [server, setServer] = useState<{ customer: Customer | null; ready: boolean }>({ customer: null, ready: false });

  useEffect(() => {
    if (!isApiEnabled) return undefined;
    let cancelled = false;
    authService
      .currentCustomer()
      .then((customer) => !cancelled && setServer({ customer, ready: true }))
      .catch(() => !cancelled && setServer({ customer: null, ready: true }));
    return () => {
      cancelled = true;
    };
  }, []);

  const customer = isApiEnabled ? server.customer : demoCustomer;
  const ready = isApiEnabled ? server.ready : demoReady;

  const value = useMemo<AuthContextValue>(() => {
    const set = (c: Customer | null) => (isApiEnabled ? setServer({ customer: c, ready: true }) : setDemoCustomer(c));
    return {
      customer,
      ready,
      login: async (input) => {
        const c = await authService.login(input);
        set(c);
        return c;
      },
      register: async (input) => {
        const c = await authService.register(input);
        set(c);
        return c;
      },
      logout: async () => {
        await authService.logout();
        set(null);
      },
      updateCustomer: (c) => set(c),
    };
  }, [customer, ready, setDemoCustomer]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
