// Products of the home page row "Pieces We Love". Backend: GET / PUT /api/admin/settings/home-page { productIds: [48, 2] }
import { api } from './client';
import { readHomeProducts } from '@/lib/shop/homeProducts';

const PATH = '/admin/settings/home-page';

/** The chosen product ids in order; null = never chosen (the website picks some itself). */
export const getHomeProducts = async (): Promise<string[] | null> => readHomeProducts(await api.get<unknown>(PATH));
export const saveHomeProducts = async (ids: string[]): Promise<string[]> => readHomeProducts(await api.put<unknown>(PATH, { productIds: ids.map(Number) })) ?? [];
