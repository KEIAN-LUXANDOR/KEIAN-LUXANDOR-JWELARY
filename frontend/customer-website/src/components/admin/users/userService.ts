// Admin users. Backend: GET/POST /api/admin/users, PUT/DELETE /api/admin/users/{id}
import { createResource } from '@/components/admin/services/createResource';
import type { AdminUser } from '@/components/admin/types/models';

export const userService = createResource<AdminUser>('users', '/admin/users', 'usr');
