import type { AdminUser, Permission } from '@/lib/types/admin';

/** Which permission each admin page needs. Pages not listed are open to every admin. */
const ROUTE_PERMISSIONS: [prefix: string, permission: Permission][] = [
  ['/admin/products', 'catalog'],
  ['/admin/collections', 'catalog'],
  ['/admin/specifications', 'catalog'],
  ['/admin/inventory', 'catalog'],
  ['/admin/pricing', 'catalog'],
  ['/admin/orders', 'orders'],
  ['/admin/inbox', 'customers'],
  ['/admin/customers', 'customers'],
  ['/admin/payments', 'payments'],
  ['/admin/offers', 'marketing'],
  ['/admin/coupons', 'marketing'],
  ['/admin/pages', 'marketing'],
  ['/admin/menus', 'marketing'],
  ['/admin/banners', 'marketing'],
  ['/admin/newsletter', 'marketing'],
  ['/admin/reviews', 'marketing'],
  ['/admin/reports', 'reports'],
  ['/admin/users', 'users'],
  ['/admin/settings', 'settings'],
];

export const permissionForPath = (pathname: string): Permission | null =>
  ROUTE_PERMISSIONS.find(([prefix]) => pathname === prefix || pathname.startsWith(`${prefix}/`))?.[1] ?? null;

export const can = (user: AdminUser | null, permission: Permission | null): boolean =>
  Boolean(user) && (permission === null || user!.role === 'Owner' || user!.permissions.includes(permission));
