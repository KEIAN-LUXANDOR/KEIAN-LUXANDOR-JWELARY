import { describe, expect, it } from 'vitest';
import { DEFAULT_SHIPPING as R, missingForFree, readShippingRules, shippingDetail, shippingFor, shippingHeadline } from '@/lib/shop/shipping';

describe('shipping charges', () => {
  it('charges below the limit and is free from the limit on', () => {
    expect(shippingFor(R, 'United States', 499)).toBe(25);
    expect(shippingFor(R, 'India', 499)).toBe(60);
    expect(shippingFor(R, 'United States', 500)).toBe(0);
    expect(shippingFor(R, 'India', 500)).toBe(0);
    expect(missingForFree(R, 'United States', 420)).toBe(80);
    expect(missingForFree(R, 'United States', 500)).toBe(0);
  });
  it('writes texts that match the rules', () => {
    expect(shippingHeadline(R)).toBe('Free insured shipping on orders of $500 or more');
    expect(shippingHeadline({ ...R, freeFromUsd: 0 })).toBe('Free insured shipping on every order');
    expect(shippingDetail({ ...R, usUsd: 0 })).toContain('free within the United States and $60 to other countries');
  });
  it('ignores an unusable backend answer', () => {
    expect(readShippingRules(null)).toBeNull();
    expect(readShippingRules({ freeFromUsd: 500, usUsd: null, internationalUsd: 60 })).toBeNull();
    expect(readShippingRules({ freeFromUsd: 0, usUsd: 0, internationalUsd: 0 })).toEqual({ freeFromUsd: 0, usUsd: 0, internationalUsd: 0 });
  });
});
