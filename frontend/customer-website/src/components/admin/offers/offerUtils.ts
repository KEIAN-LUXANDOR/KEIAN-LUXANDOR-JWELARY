import { METALS, metalLabel } from '@/components/admin/constants';
import type { Coupon, DiscountType, Offer } from '@/components/admin/types/models';
import { formatCurrency } from '@/components/admin/utils/format';

export type ScheduleStatus = 'Live' | 'Scheduled' | 'Ended' | 'Inactive';

export const offerStatus = (o: Offer, now = new Date()): ScheduleStatus => {
  if (new Date(o.endsAt) < now) return 'Ended';          // past its end date, whether switched on or off
  if (!o.active) return 'Inactive';
  if (new Date(o.startsAt) > now) return 'Scheduled';
  return 'Live';
};

export const discountLabel = (type: DiscountType, value: number) => (type === 'percent' ? `${value}% off` : `${formatCurrency(value)} off`);

export const offerTarget = (o: Offer, categoryName: (slug: string) => string) =>
  o.appliesTo === 'all' ? 'Everything' : o.appliesTo === 'metal' ? metalLabel(o.target) : categoryName(o.target);

export type CouponStatus = 'Live' | 'Ended' | 'Used up' | 'Inactive';

export const couponStatus = (c: Coupon, now = new Date()): CouponStatus => {
  if (c.expiresAt && new Date(c.expiresAt) < now) return 'Ended';   // past its expiry date, whether switched on or off
  if (!c.active) return 'Inactive';
  if (c.usageLimit != null && c.usedCount >= c.usageLimit) return 'Used up';
  return 'Live';
};

export const METAL_OPTIONS = METALS.map((m) => ({ value: m.value, label: m.label }));
