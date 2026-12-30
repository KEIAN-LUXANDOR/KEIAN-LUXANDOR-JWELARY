// PAGE: InboxPage  →  src/components/admin/InboxPage.tsx  (this file only sets the address and title)
import type { Metadata } from 'next';
import InboxPage from '@/components/admin/InboxPage';

export const metadata: Metadata = { title: 'Inbox' };

// Address: /admin/inbox
export default function Page() {
  return <InboxPage />;
}
