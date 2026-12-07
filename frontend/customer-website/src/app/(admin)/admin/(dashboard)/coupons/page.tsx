import type { Metadata } from 'next';
import CouponManager from '@/components/admin/coupons/CouponManager';

export const metadata: Metadata = { title: 'Coupons' };

// Address: /coupons
export default function Page() {
  return <CouponManager />;
}
