// Pictures of the header, home page and footer. Backend: GET / PUT /api/admin/settings/site-images { beads: '/media/….webp' }
import { api } from './client';
import { readSiteImages, type SiteImages } from '@/lib/shop/siteImages';

const PATH = '/admin/settings/site-images';

export const getSiteImages = async (): Promise<SiteImages> => readSiteImages(await api.get<unknown>(PATH));
/** Send only what changed; '' puts the website's own picture back. */
export const saveSiteImages = async (changes: SiteImages): Promise<SiteImages> => readSiteImages(await api.put<unknown>(PATH, changes));
