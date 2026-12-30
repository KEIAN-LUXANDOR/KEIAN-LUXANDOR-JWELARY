import type { IconName } from '@/components/admin/common/Icon';
import type { Permission } from '@/lib/types/admin';

export interface NavItem {
  href: string;
  label: string;
  icon: IconName;
  permission: Permission | null;
  /** Submenu, shown indented under this item. */
  children?: NavItem[];
}

export interface NavGroup {
  title: string;
  items: NavItem[];
}

/** Sidebar menu. Items the signed-in admin has no permission for are hidden. */
export const NAV_GROUPS: NavGroup[] = [
  { title: 'Overview', items: [{ href: '/admin/dashboard', label: 'Dashboard', icon: 'dashboard', permission: null }] },
  {
    title: 'Catalog',
    items: [
      { href: '/admin/products', label: 'Products', icon: 'box', permission: 'catalog' },
      { href: '/admin/products/categories', label: 'Categories', icon: 'tag', permission: 'catalog' },
      { href: '/admin/collections', label: 'Collections', icon: 'grid', permission: 'catalog' },
      { href: '/admin/specifications', label: 'Specifications', icon: 'sliders', permission: 'catalog' },
      { href: '/admin/inventory', label: 'Inventory', icon: 'layers', permission: 'catalog' },
      { href: '/admin/pricing', label: 'Pricing', icon: 'dollar', permission: 'catalog' },
    ],
  },
  {
    title: 'Sales',
    items: [
      { href: '/admin/orders', label: 'Orders', icon: 'cart', permission: 'orders' },
      { href: '/admin/inbox', label: 'Inbox', icon: 'inbox', permission: 'customers' },
      { href: '/admin/customers', label: 'Customers', icon: 'users', permission: 'customers' },
      { href: '/admin/payments', label: 'Payments', icon: 'card', permission: 'payments' },
    ],
  },
  {
    title: 'Pages',
    items: [
      {
        href: '/admin/pages/header',
        label: 'Header',
        icon: 'header',
        permission: 'marketing',
        children: [{ href: '/admin/menus', label: 'Menus', icon: 'menu', permission: 'marketing' }],
      },
      { href: '/admin/pages/home', label: 'Home Page', icon: 'home', permission: 'marketing' },
      { href: '/admin/pages/footer', label: 'Footer', icon: 'footer', permission: 'marketing' },
    ],
  },
  {
    title: 'Marketing',
    items: [
      { href: '/admin/offers', label: 'Offers', icon: 'percent', permission: 'marketing' },
      { href: '/admin/coupons', label: 'Coupons', icon: 'ticket', permission: 'marketing' },
      { href: '/admin/banners', label: 'Banners', icon: 'image', permission: 'marketing' },
      { href: '/admin/newsletter', label: 'Newsletter', icon: 'mail', permission: 'marketing' },
      { href: '/admin/reviews', label: 'Reviews', icon: 'star', permission: 'marketing' },
    ],
  },
  {
    title: 'Business',
    items: [
      { href: '/admin/reports', label: 'Reports', icon: 'chart', permission: 'reports' },
      { href: '/admin/users', label: 'Admin Users', icon: 'shield', permission: 'users' },
      { href: '/admin/settings', label: 'Settings', icon: 'settings', permission: 'settings' },
    ],
  },
];

/** The most specific menu item for a page, e.g. /products/categories → Categories (not Products). */
export const activeHref = (pathname: string): string | null => {
  const all = NAV_GROUPS.flatMap((g) => g.items.flatMap((i) => [i.href, ...(i.children ?? []).map((c) => c.href)]));
  return all.filter((h) => pathname === h || pathname.startsWith(`${h}/`)).sort((a, b) => b.length - a.length)[0] ?? null;
};
