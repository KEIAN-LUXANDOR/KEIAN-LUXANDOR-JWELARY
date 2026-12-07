import type { Metadata } from 'next';
import BannerManager from '@/components/admin/banners/BannerManager';

export const metadata: Metadata = { title: 'Banners' };

// Address: /banners
export default function Page() {
  return <BannerManager />;
}
