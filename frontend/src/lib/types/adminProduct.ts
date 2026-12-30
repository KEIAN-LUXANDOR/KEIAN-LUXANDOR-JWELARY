// A product exactly as the Spring Boot backend sends and accepts it in the admin panel.
// Backend: admin/product/AdminProductResponse.java and AdminProductRequest.java (GET/POST/PUT /api/admin/products).
import type { PriceMode } from './adminPricing';

export type ProductLifecycle = 'active' | 'draft' | 'archived';
export type MediaType = 'IMAGE' | 'VIDEO';

export interface AdminVariant {
  id: number | null; // null = new variant, not saved yet
  metalTypeId: number | null;
  metalTypeName?: string;
  purityId: number | null;
  purityName?: string;
  metalColour: string | null;
  size: string | null;
  metalWeight: number | null; // grams
  diamondPieces: number | null;
  diamondWeight: number | null; // carats
  makingCharge: number | null;
  sellingPrice: number | null; // INR
  compareAtPrice: number | null;
  stock: number;
  lowStockThreshold: number;
  diamondShape: string | null;
  diamondColour: string | null;
  diamondClarity: string | null;
  currency: string;
  priceCalculationMode: PriceMode;
  // read-only, from the backend's price calculation
  calculatedTotal?: number | null;
  pricingCalculatedAt?: string | null;
}

export interface AdminMedia {
  id: number | null; // null = new, not saved yet
  variantId: number | null;
  /** The color a photo or video shows (Yellow Gold, Rose Gold …); null = every color. Saved through a variant of that color. */
  metalTypeId: number | null;
  imageUrl: string;
  altText: string | null;
  displayOrder: number;
  primary: boolean;
  mediaType: MediaType;
  thumbnailUrl: string | null; // cover picture for a video
}

export interface AdminSeo {
  urlSlug: string;
  seoTitle: string | null;
  metaDescription: string | null;
  metaKeywords: string | null;
  canonicalUrl: string | null;
}

export interface AdminProduct {
  id: number;
  sku: string;
  name: string;
  shortDescription: string | null;
  description: string | null;
  categoryId: number;
  categoryName: string;
  categorySlug: string;
  productType: string | null;
  badge: string | null;
  status: ProductLifecycle;
  active: boolean;
  tags: string[];
  variants: AdminVariant[];
  images: AdminMedia[];
  seo: (AdminSeo & { id?: number }) | null;
}

/** What the product form edits and sends (POST / PUT body). */
export type AdminProductDraft = Omit<AdminProduct, 'id' | 'categoryName' | 'categorySlug' | 'active' | 'categoryId'> & {
  categoryId: number | null;
};

/** Choices for the form's drop-downs, collected from existing products (the backend has no list endpoint for them). */
export interface ReferenceOptions {
  categories: { id: number; name: string; slug: string; active?: boolean }[];
  metals: { metalTypeId: number; metalTypeName: string; purityId: number; purityName: string; active?: boolean }[];
}
