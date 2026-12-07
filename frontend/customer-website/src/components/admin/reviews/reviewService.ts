// Customer reviews. Backend: GET/POST /api/admin/reviews, PUT/DELETE /api/admin/reviews/{id}
import { createResource } from '@/components/admin/services/createResource';
import type { Review } from '@/components/admin/types/models';

export const reviewService = createResource<Review>('reviews', '/admin/reviews', 'rev');
