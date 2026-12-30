// Discount offers. Backend: GET/POST /api/admin/offers, PUT/DELETE /api/admin/offers/{id}
import { createResource } from './createResource';
import type { Offer } from '@/lib/types/admin';

export const offerService = createResource<Offer>('offers', '/admin/offers', 'off');
