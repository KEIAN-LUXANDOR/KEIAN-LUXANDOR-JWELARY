// Coupon codes. Backend: GET/POST /api/admin/coupons, PUT/DELETE /api/admin/coupons/{id}
import { createResource } from './createResource';
import type { Coupon } from '@/lib/types/admin';

export const couponService = createResource<Coupon>('coupons', '/admin/coupons', 'cpn');
