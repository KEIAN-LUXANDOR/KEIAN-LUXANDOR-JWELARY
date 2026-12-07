// Categories. Backend: GET/POST /api/admin/categories, PUT/DELETE /api/admin/categories/{id}
import { createResource } from '@/components/admin/services/createResource';
import type { Category } from '@/components/admin/types/models';

export const categoryService = createResource<Category>('categories', '/admin/categories', 'cat');
