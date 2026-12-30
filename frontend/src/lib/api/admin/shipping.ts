// Shipping charges. Backend: GET / PUT /api/admin/settings/shipping { freeFromUsd, usUsd, internationalUsd } (whole US dollars).
import { api } from './client';
import { DEFAULT_SHIPPING, readShippingRules, type ShippingRules } from '@/lib/shop/shipping';

const PATH = '/admin/settings/shipping';
const read = (raw: unknown): ShippingRules => readShippingRules(raw) ?? DEFAULT_SHIPPING;

export const getShipping = async (): Promise<ShippingRules> => read(await api.get<unknown>(PATH));
export const saveShipping = async (rules: ShippingRules): Promise<ShippingRules> => read(await api.put<unknown>(PATH, rules));
