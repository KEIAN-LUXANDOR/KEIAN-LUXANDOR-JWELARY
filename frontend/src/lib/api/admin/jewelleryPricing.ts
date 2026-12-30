// Jewellery pricing (Admin → Pricing).
// Backend: GET/PUT /api/admin/settings/jewellery-pricing          (AdminSettingsController)
//          GET /api/admin/products, PUT /api/admin/products/{id}   (AdminProductController)
import { api } from './client';
import type { BackendProduct, BackendVariant, JewelleryRates, PriceMode } from '@/lib/types/adminPricing';

const RATES = '/admin/settings/jewellery-pricing';

const num = (v: unknown): number | null => (v === null || v === undefined || v === '' ? null : Number(v));

const toRates = (r: JewelleryRates): JewelleryRates => ({
  gold24kRatePerGram: num(r.gold24kRatePerGram),
  silver925RatePerGram: num(r.silver925RatePerGram),
  diamondRatePerCarat: num(r.diamondRatePerCarat),
  goldMakingChargePerGram: num(r.goldMakingChargePerGram),
  silverMakingChargePerGram: num(r.silverMakingChargePerGram),
  updatedAt: r.updatedAt ?? null,
});

export const getJewelleryRates = async (): Promise<JewelleryRates> => toRates(await api.get<JewelleryRates>(RATES));

/** Saves all five rates. Existing product prices do NOT change; recalculate them on the Pricing page. */
export const saveJewelleryRates = async (rates: Omit<JewelleryRates, 'updatedAt'>): Promise<JewelleryRates> =>
  toRates(await api.put<JewelleryRates>(RATES, rates));

/** Every product with its variants, straight from the backend (numbers as numbers). */
export async function getPricedProducts(): Promise<BackendProduct[]> {
  const list = await api.get<BackendProduct[]>('/admin/products');
  return list.map((p) => ({
    ...p,
    variants: (p.variants ?? []).map((v) => ({
      ...v,
      metalWeight: num(v.metalWeight),
      diamondWeight: num(v.diamondWeight),
      makingCharge: num(v.makingCharge),
      sellingPrice: Number(v.sellingPrice),
      compareAtPrice: num(v.compareAtPrice),
      metalCost: num(v.metalCost),
      diamondCost: num(v.diamondCost),
      calculatedMakingCharge: num(v.calculatedMakingCharge),
      calculatedTotal: num(v.calculatedTotal),
      priceCalculationMode: (v.priceCalculationMode === 'CALCULATED' ? 'CALCULATED' : 'MANUAL') as PriceMode,
    })),
  }));
}

export interface VariantPriceChange {
  /** id null = a new version. */
  variant: Omit<BackendVariant, 'id'> & { id: number | null };
  mode: PriceMode;
  /** Only for MANUAL. Leave out to keep the current price. */
  sellingPrice?: number;
}

/**
 * Saves the price mode / price of some variants of one product. The backend recalculates CALCULATED variants
 * with today's rates. Variants, photos, SEO and tags that are not sent stay as they are.
 */
export async function saveVariantPrices(product: BackendProduct, changes: VariantPriceChange[]): Promise<BackendProduct> {
  return api.put<BackendProduct>(`/admin/products/${product.id}`, {
    sku: product.sku,
    name: product.name,
    shortDescription: product.shortDescription,
    description: product.description,
    categoryId: product.categoryId,
    productType: product.productType,
    badge: product.badge,
    status: product.status,
    tags: null,
    images: null,
    seo: null,
    variants: changes.map(({ variant: v, mode, sellingPrice }) => ({
      id: v.id,
      metalTypeId: v.metalTypeId,
      purityId: v.purityId,
      metalColour: v.metalColour,
      size: v.size,
      metalWeight: v.metalWeight,
      diamondPieces: v.diamondPieces,
      diamondWeight: v.diamondWeight,
      makingCharge: v.makingCharge,
      sellingPrice: mode === 'MANUAL' ? sellingPrice ?? v.sellingPrice : v.sellingPrice,
      compareAtPrice: v.compareAtPrice,
      stock: v.stock,
      lowStockThreshold: v.lowStockThreshold,
      diamondShape: v.diamondShape,
      diamondColour: v.diamondColour,
      diamondClarity: v.diamondClarity,
      currency: v.currency,
      priceCalculationMode: mode,
    })),
  });
}
