// PAGE: SettingsPage  →  src/components/admin/SettingsPage.tsx  (this file only sets the address and title)
import type { Metadata } from 'next';
import SettingsPage from '@/components/admin/SettingsPage';

export const metadata: Metadata = { title: 'Settings' };

// Address: /settings
export default function Page() {
  return <SettingsPage />;
}
