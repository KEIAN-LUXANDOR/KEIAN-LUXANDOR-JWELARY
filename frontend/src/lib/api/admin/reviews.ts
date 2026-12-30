// Customer reviews. Backend: GET/POST /api/admin/reviews, PUT/DELETE /api/admin/reviews/{id}
import { createResource } from './createResource';
import type { Review } from '@/lib/types/admin';

export const reviewService = createResource<Review>('reviews', '/admin/reviews', 'rev');
