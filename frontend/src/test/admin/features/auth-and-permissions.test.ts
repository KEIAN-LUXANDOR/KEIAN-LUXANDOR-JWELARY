
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import {
  currentUser,
  login,
  logout,
} from '@/lib/api/admin/auth';

import {
  can,
  permissionForPath,
} from '@/lib/admin/users/permissions';

import type { AdminUser } from '@/lib/types/admin';

const fetchMock = vi.fn();

function jsonResponse(
  body: unknown,
  status = 200,
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json',
    },
  });
}

describe('admin authentication', () => {
  beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('signs in through the secure admin login endpoint', async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse({
        email: 'admin@keianluxandor.com',
        role: 'ADMIN',
      }),
    );

    const user = await login(
      'admin@keianluxandor.com',
      'correct-password',
    );

    expect(user.email).toBe('admin@keianluxandor.com');
    expect(user.role).toBe('Owner');

    expect(fetchMock).toHaveBeenCalledWith(
      '/api/admin/auth/login',
      expect.objectContaining({
        method: 'POST',
        credentials: 'same-origin',
        cache: 'no-store',
        body: JSON.stringify({
          email: 'admin@keianluxandor.com',
          password: 'correct-password',
        }),
      }),
    );
  });

  it('rejects incorrect login credentials', async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse(
        { message: 'Email or password is incorrect.' },
        401,
      ),
    );

    await expect(
      login('admin@keianluxandor.com', 'wrong-password'),
    ).rejects.toThrow('Email or password is incorrect.');
  });

  it('retrieves the authenticated admin session', async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse({
        user: {
          email: 'admin@keianluxandor.com',
          role: 'ADMIN',
        },
      }),
    );

    const user = await currentUser();

    expect(user).not.toBeNull();
    expect(user?.email).toBe('admin@keianluxandor.com');
    expect(user?.role).toBe('Owner');

    expect(fetchMock).toHaveBeenCalledWith(
      '/api/admin/auth/session',
      expect.objectContaining({
        method: 'GET',
        credentials: 'same-origin',
        cache: 'no-store',
      }),
    );
  });

  it('returns null when no admin session exists', async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse({ user: null }),
    );

    await expect(currentUser()).resolves.toBeNull();
  });

  it('rejects an invalid admin session', async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse({
        user: {
          email: 'customer@example.com',
          role: 'CUSTOMER',
        },
      }),
    );

    await expect(currentUser()).rejects.toThrow(
      'Invalid admin session.',
    );
  });

  it('signs out through the secure admin logout endpoint', async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse({
        message: 'Admin signed out successfully.',
      }),
    );

    await expect(logout()).resolves.toBeUndefined();

    expect(fetchMock).toHaveBeenCalledWith(
      '/api/admin/auth/logout',
      expect.objectContaining({
        method: 'POST',
        credentials: 'same-origin',
        cache: 'no-store',
      }),
    );
  });

  it('reports a logout failure', async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse(
        { message: 'Unable to sign out.' },
        503,
      ),
    );

    await expect(logout()).rejects.toThrow(
      'Unable to sign out.',
    );
  });
});

describe('admin permissions', () => {
  const staff: AdminUser = {
    id: 's',
    name: 'S',
    email: 's@x.com',
    role: 'Staff',
    permissions: ['catalog', 'orders'],
    active: true,
    lastLoginAt: null,
  };

  const owner: AdminUser = {
    ...staff,
    id: 'o',
    role: 'Owner',
    permissions: [],
  };

  it('maps admin pages to their required permissions', () => {
    expect(
      permissionForPath('/admin/products/categories'),
    ).toBe('catalog');

    expect(
      permissionForPath('/admin/orders/ord_1'),
    ).toBe('orders');

    expect(
      permissionForPath('/admin/dashboard'),
    ).toBeNull();
  });

  it('allows staff into permitted areas and owners everywhere', () => {
    expect(can(staff, 'orders')).toBe(true);
    expect(can(staff, 'settings')).toBe(false);
    expect(can(owner, 'settings')).toBe(true);
    expect(can(null, null)).toBe(false);
  });
});
