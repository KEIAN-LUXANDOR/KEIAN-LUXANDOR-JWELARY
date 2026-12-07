// Discount offers. Backend: GET/POST /api/admin/offers, PUT/DELETE /api/admin/offers/{id}
import { createResource } from '@/components/admin/services/createResource';
import type { Offer } from '@/components/admin/types/models';

export const offerService = createResource<Offer>('offers', '/admin/offers', 'off');
