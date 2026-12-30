'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Icon from '@/components/admin/common/Icon';
import Logo from '@/components/admin/common/Logo';
import { can } from '@/lib/admin/users/permissions';
import type { AdminUser } from '@/lib/types/admin';
import { activeHref, NAV_GROUPS, type NavItem } from '@/lib/admin/sidebar/navItems';
import useNewInquiries from '@/lib/admin/hooks/useNewInquiries';

interface SidebarProps {
  user: AdminUser;
  open: boolean; // mobile drawer
  onClose: () => void;
}

export default function Sidebar({ user, open, onClose }: SidebarProps) {
  const pathname = usePathname();
  const current = activeHref(pathname);
  const [closed, setClosed] = useState<string[]>([]); // submenus folded in by the admin
  const newInquiries = useNewInquiries(can(user, 'customers'), pathname);

  const link = (item: NavItem) => {
    const active = current === item.href;
    return (
      <Link href={item.href} className={`sidebar__link ${active ? 'is-active' : ''}`} aria-current={active ? 'page' : undefined} onClick={onClose}>
        <Icon name={item.icon} size={17} />
        {item.label}
        {item.href === '/admin/inbox' && newInquiries > 0 && (
          <span className="sidebar__count" aria-label={`${newInquiries} new`}>
            {newInquiries}
          </span>
        )}
      </Link>
    );
  };

  return (
    <>
      <aside className={`sidebar ${open ? 'is-open' : ''}`} aria-label="Admin menu">
        <div className="sidebar__brand">
          <Link href="/admin/dashboard" onClick={onClose} aria-label="Dashboard">
            <Logo light height={30} />
          </Link>
          <span className="sidebar__tag">Admin</span>
        </div>
        <nav className="sidebar__nav">
          {NAV_GROUPS.map((group) => {
            const items = group.items.filter((i) => can(user, i.permission));
            if (items.length === 0) return null;
            return (
              <div key={group.title} className="sidebar__group">
                <p className="sidebar__group-title">{group.title}</p>
                <ul>
                  {items.map((item) => {
                    const sub = (item.children ?? []).filter((c) => can(user, c.permission));
                    if (!sub.length) return <li key={item.href}>{link(item)}</li>;
                    // the submenu of the open page is never folded in
                    const shown = !closed.includes(item.href) || sub.some((c) => c.href === current);
                    return (
                      <li key={item.href} className="sidebar__parent">
                        {link(item)}
                        <button
                          type="button"
                          className="sidebar__fold"
                          aria-expanded={shown}
                          aria-label={`${item.label} submenu`}
                          onClick={() => setClosed((list) => (list.includes(item.href) ? list.filter((h) => h !== item.href) : [...list, item.href]))}
                        >
                          <Icon name={shown ? 'chevronDown' : 'chevronRight'} size={15} />
                        </button>
                        {shown && (
                          <ul className="sidebar__sub">
                            {sub.map((c) => (
                              <li key={c.href}>{link(c)}</li>
                            ))}
                          </ul>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </nav>
        <a className="sidebar__store" href="/" target="_blank" rel="noreferrer">
          <Icon name="external" size={15} /> View website
        </a>
      </aside>
      {open && <div className="sidebar__scrim" onClick={onClose} aria-hidden="true" />}
    </>
  );
}
