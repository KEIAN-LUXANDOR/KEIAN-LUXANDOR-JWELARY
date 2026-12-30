
import type { AdminUser, Permission } from '@/lib/types/admin';

interface AdminSession {
  email: string;
  role: 'ADMIN';
}

interface LoginResponse {
  email: string;
  role: 'ADMIN';
}

interface SessionResponse {
  user: AdminSession | null;
}

const ADMIN_PERMISSIONS: Permission[] = [
  'catalog',
  'orders',
  'customers',
  'payments',
  'marketing',
  'reports',
  'users',
  'settings',
];

class AuthError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'AuthError';
  }
}

function toAdminUser(session: AdminSession): AdminUser {
  return {
    id: 'admin',
    name: 'Administrator',
    email: session.email,
    role: 'Owner',
    permissions: ADMIN_PERMISSIONS,
    active: true,
    lastLoginAt: null,
  };
}

async function readError(response: Response): Promise<string> {
  try {
    const body = (await response.json()) as { message?: string };
    return body.message || 'An unexpected error occurred.';
  } catch {
    return 'An unexpected error occurred.';
  }
}

/** Sign in through the secure Next.js admin login route. */
export async function login(
  email: string,
  password: string,
): Promise<AdminUser> {
  const response = await fetch('/api/admin/auth/login', {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    credentials: 'same-origin',
    cache: 'no-store',
    body: JSON.stringify({ email, password }),
  });

  if (!response.ok) {
    throw new AuthError(await readError(response));
  }

  const result = (await response.json()) as LoginResponse;

  if (
    typeof result.email !== 'string' ||
    result.role !== 'ADMIN'
  ) {
    throw new AuthError('Invalid authentication response.');
  }

  return toAdminUser(result);
}

/** Verify the current admin session with the backend. */
export async function currentUser(): Promise<AdminUser | null> {
  const response = await fetch('/api/admin/auth/session', {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
    credentials: 'same-origin',
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new AuthError(await readError(response));
  }

  const result = (await response.json()) as SessionResponse;

  if (!result.user) {
    return null;
  }

  if (result.user.role !== 'ADMIN') {
    throw new AuthError('Invalid admin session.');
  }

  return toAdminUser(result.user);
}

/** Sign out and clear the secure admin session cookie. */
export async function logout(): Promise<void> {
  const response = await fetch('/api/admin/auth/logout', {
    method: 'POST',
    headers: {
      Accept: 'application/json',
    },
    credentials: 'same-origin',
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new AuthError(await readError(response));
  }
}

/**
 * Password reset will be connected after the backend reset workflow
 * and email delivery have been implemented.
 */
export async function requestPasswordReset(
  _email: string,
): Promise<void> {
  throw new AuthError(
    'Password reset is not available yet. Please contact the store administrator.',
  );
}
