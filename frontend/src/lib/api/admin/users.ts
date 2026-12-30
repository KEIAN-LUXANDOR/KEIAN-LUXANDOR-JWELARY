// Admin users. Backend: GET/POST /api/admin/users, PUT/DELETE /api/admin/users/{id}
import { createResource } from './createResource';
import type { AdminUser } from '@/lib/types/admin';

export const userService = createResource<AdminUser>('users', '/admin/users', 'usr');
