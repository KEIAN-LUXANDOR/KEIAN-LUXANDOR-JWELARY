// Jewellery pricing: the shapes the Spring Boot backend sends and accepts.
// Backend: admin/settings/AdminSettingsController (rates) and admin/product/AdminProductController (variants).

/** Central rates, all in INR. Saved in the `store_settings` table. Null = not set yet. */
export interface JewelleryRates {
  gold24kRatePerGram: number | null;
  silver925RatePerGram: number | null;
  diamondRatePerCarat: number | null;
  goldMakingChargePerGram: number | null;
  silverMakingChargePerGram: number | null;
  updatedAt?: string | null;
}

export type PriceMode = 'CALCULATED' | 'MANUAL';

/** One variant as GET /api/admin/products returns it (only the fields the Pricing page uses + what a save needs). */
export interface BackendVariant {
  id: number;
  metalTypeId: number;
  metalTypeName: string;
  purityId: number;
  purityName: string;
  metalColour: string | null;
  size: string | null;
  metalWeight: number | null;
  diamondPieces: number | null;
  diamondWeight: number | null;
  makingCharge: number | null;
  sellingPrice: number;
  compareAtPrice: number | null;
  stock: number;
  lowStockThreshold: number;
  diamondShape: string | null;
  diamondColour: string | null;
  diamondClarity: string | null;
  currency: string;
  active: boolean;
  priceCalculationMode: PriceMode;
  metalCost: number | null;
  diamondCost: number | null;
  calculatedMakingCharge: number | null;
  calculatedTotal: number | null;
  pricingCalculatedAt: string | null;
}

export interface BackendProduct {
  id: number;
  sku: string;
  name: string;
  shortDescription: string | null;
  description: string | null;
  categoryId: number;
  categoryName: string;
  productType: string | null;
  badge: string | null;
  status: string;
  variants: BackendVariant[];
}

/** One row of the Pricing table: a product variant with its product. */
export interface PriceRow {
  product: BackendProduct;
  variant: BackendVariant;
}

/** The parts of a calculated price, in INR. */
export interface PriceBreakdown {
  metalCost: number;
  diamondCost: number;
  makingCharge: number;
  total: number;
}
