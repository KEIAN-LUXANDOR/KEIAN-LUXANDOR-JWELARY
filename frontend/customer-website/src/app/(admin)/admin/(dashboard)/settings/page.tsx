import type { Metadata } from 'next';
import SettingsForm from '@/components/admin/settings/SettingsForm';

export const metadata: Metadata = { title: 'Settings' };

// Address: /settings
export default function Page() {
  return <SettingsForm />;
}
