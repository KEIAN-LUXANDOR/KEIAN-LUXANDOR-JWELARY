// Metal rates (USD per gram). Backend: GET /api/admin/pricing/metal-rates, PUT /api/admin/pricing/metal-rates/{id}
import { createResource } from './createResource';
import type { MetalRate } from '@/lib/types/admin';

export const metalRateService = createResource<MetalRate>('metalRates', '/admin/pricing/metal-rates', 'rate');
