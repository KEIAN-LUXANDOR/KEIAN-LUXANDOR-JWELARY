// Homepage banners. Backend (V008 banners table): GET/POST /api/admin/banners, GET/PUT/DELETE /api/admin/banners/{id}.
// PUT needs the whole banner, so updates load it first (fullUpdate). The website reads GET /api/banners?placement=home-hero.
import { createResource } from './createResource';
import type { Banner } from '@/lib/types/admin';

export const bannerService = createResource<Banner>('banners', '/admin/banners', 'ban', true);
