// Homepage banners. Backend: GET/POST /api/admin/banners, PUT/DELETE /api/admin/banners/{id}
import { createResource } from '@/components/admin/services/createResource';
import type { Banner } from '@/components/admin/types/models';

export const bannerService = createResource<Banner>('banners', '/admin/banners', 'ban');
