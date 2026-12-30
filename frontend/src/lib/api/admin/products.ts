// Products — backend: AdminProductController (admin/product/)
//   GET    /api/admin/products                         all products (draft and archived too)
//   GET    /api/admin/products/{id}
//   POST   /api/admin/products                         create
//   PUT    /api/admin/products/{id}                    update (variants, photos and SEO not sent stay as they are)
//   DELETE /api/admin/products/{id}                    archive (hide)
//   PUT    /api/admin/products/{id}/restore            un-archive
//   DELETE /api/admin/products/{id}/permanent          delete for good
//   DELETE /api/admin/products/{productId}/media/{id}  delete one photo or video
import { api } from './client';
import { getExchangeRate } from './exchangeRate';
import type { Resource } from './createResource';
import type { Metal, Product } from '@/lib/types/admin';
import type { AdminMedia, AdminProduct, AdminProductDraft, AdminVariant, ReferenceOptions } from '@/lib/types/adminProduct';

const BASE = '/admin/products';
const num = (v: unknown): number | null => (v === null || v === undefined || v === '' ? null : Number(v));

/** Numbers as numbers, lower-case status, empty lists instead of null. */
function clean(p: AdminProduct): AdminProduct {
  return {
    ...p,
    status: (String(p.status ?? 'draft').toLowerCase() as AdminProduct['status']),
    tags: p.tags ?? [],
    variants: (p.variants ?? []).map((v) => ({
      ...v,
      metalWeight: num(v.metalWeight),
      diamondPieces: num(v.diamondPieces),
      diamondWeight: num(v.diamondWeight),
      makingCharge: num(v.makingCharge),
      sellingPrice: num(v.sellingPrice),
      compareAtPrice: num(v.compareAtPrice),
      stock: Number(v.stock ?? 0),
      lowStockThreshold: Number(v.lowStockThreshold ?? 2),
      calculatedTotal: num(v.calculatedTotal),
      priceCalculationMode: v.priceCalculationMode === 'CALCULATED' ? 'CALCULATED' : 'MANUAL',
    })),
    images: (p.images ?? [])
      .map((m) => ({ ...m, metalTypeId: (p.variants ?? []).find((v) => v.id === m.variantId)?.metalTypeId ?? null, mediaType: (String(m.mediaType ?? 'IMAGE').toUpperCase() === 'VIDEO' ? 'VIDEO' : 'IMAGE') as AdminMedia['mediaType'], primary: Boolean(m.primary), displayOrder: Number(m.displayOrder ?? 0) }))
      .sort((a, b) => a.displayOrder - b.displayOrder),
  };
}

/** `keepMedia`: send no photo list, so the backend leaves photos (and the main photo) exactly as they are. */
const toRequest = (d: AdminProductDraft, keepMedia = false) => ({
  sku: d.sku.trim(),
  name: d.name.trim(),
  shortDescription: d.shortDescription || null,
  description: d.description || null,
  categoryId: d.categoryId,
  productType: d.productType || null,
  badge: d.badge || null,
  status: d.status,
  tags: d.tags,
  variants: d.variants.map((v: AdminVariant) => ({
    id: v.id,
    metalTypeId: v.metalTypeId,
    purityId: v.purityId,
    metalColour: v.metalColour || null,
    size: v.size || null,
    metalWeight: v.metalWeight,
    diamondPieces: v.diamondPieces ?? 0,
    diamondWeight: v.diamondWeight ?? 0,
    makingCharge: v.makingCharge,
    sellingPrice: v.priceCalculationMode === 'MANUAL' ? v.sellingPrice : v.sellingPrice ?? 0,
    compareAtPrice: v.compareAtPrice,
    stock: v.stock,
    lowStockThreshold: v.lowStockThreshold,
    diamondShape: v.diamondShape || null,
    diamondColour: v.diamondColour || null,
    diamondClarity: v.diamondClarity || null,
    currency: v.currency || 'INR',
    priceCalculationMode: v.priceCalculationMode,
  })),
  images: keepMedia ? null : d.images.map((m, i) => ({
    id: m.id,
    variantId: null, // the backend links the photo to a variant of this color
    metalTypeId: m.metalTypeId,
    imageUrl: m.imageUrl.trim(),
    altText: m.altText || null,
    displayOrder: i + 1,
    primary: m.mediaType === 'IMAGE' && m.primary,
    mediaType: m.mediaType,
    thumbnailUrl: m.mediaType === 'VIDEO' ? m.thumbnailUrl || null : null,
  })),
  seo: d.seo && d.seo.urlSlug.trim() ? { ...d.seo, urlSlug: d.seo.urlSlug.trim() } : null,
});

export const adminProducts = {
  list: async () => (await api.get<AdminProduct[]>(BASE)).map(clean),
  get: async (id: string | number) => clean(await api.get<AdminProduct>(`${BASE}/${id}`)),
  create: async (draft: AdminProductDraft) => clean(await api.post<AdminProduct>(BASE, toRequest(draft))),
  update: async (id: number, draft: AdminProductDraft, keepMedia = false) => clean(await api.put<AdminProduct>(`${BASE}/${id}`, toRequest(draft, keepMedia))),
  archive: (id: number) => api.delete<void>(`${BASE}/${id}`),
  restore: async (id: number) => clean(await api.put<AdminProduct>(`${BASE}/${id}/restore`, {})),
  deletePermanently: (id: number) => api.delete<void>(`${BASE}/${id}/permanent`),
  deleteMedia: (productId: number, mediaId: number) => api.delete<void>(`${BASE}/${productId}/media/${mediaId}`),
  /** DELETE /api/admin/products/{id}/variants/{variantId}. The backend refuses to remove the last variant. */
  deleteVariant: (productId: number, variantId: number) => api.delete<void>(`${BASE}/${productId}/variants/${variantId}`),
  /** GET /api/admin/reference: every category and metal + purity, for the product form's choices. */
  reference: () => api.get<ReferenceOptions>('/admin/reference'),
};

/** Drop-down choices (categories, metal + purity) gathered from the products already in the backend. */
/**
 * Choices for the product form: active categories and metals from GET /api/admin/reference,
 * plus whatever `product` already uses (so an edited product keeps a hidden category).
 */
export function formOptions(ref: ReferenceOptions, product?: AdminProduct): ReferenceOptions {
  const used = product ? referenceOptions([product]) : { categories: [], metals: [] };
  const categories = ref.categories.filter((c) => c.active !== false || used.categories.some((u) => u.id === c.id));
  const metals = ref.metals.filter((m) => m.active !== false || used.metals.some((u) => u.purityId === m.purityId));
  return { categories, metals };
}

export function referenceOptions(products: AdminProduct[]): ReferenceOptions {
  const categories = new Map<number, ReferenceOptions['categories'][number]>();
  const metals = new Map<number, ReferenceOptions['metals'][number]>();
  products.forEach((p) => {
    if (p.categoryId) categories.set(p.categoryId, { id: p.categoryId, name: p.categoryName, slug: p.categorySlug });
    p.variants.forEach((v) => {
      if (v.purityId && v.metalTypeId) metals.set(v.purityId, { metalTypeId: v.metalTypeId, metalTypeName: v.metalTypeName ?? '', purityId: v.purityId, purityName: v.purityName ?? '' });
    });
  });
  return {
    categories: [...categories.values()].sort((a, b) => a.name.localeCompare(b.name)),
    metals: [...metals.values()].sort((a, b) => `${a.metalTypeName} ${a.purityName}`.localeCompare(`${b.metalTypeName} ${b.purityName}`)),
  };
}

// ── Simple one-line view for Dashboard, Inventory, Categories and Reports ──
// Uses the first variant; price shown in US dollars like the website.
async function usdRate(): Promise<number> {
  try {
    return (await getExchangeRate()).usdToInr || 96;
  } catch {
    return 96;
  }
}

function toSummary(p: AdminProduct, rate: number): Product {
  const v = p.variants[0];
  const primary = p.images.find((m) => m.primary && m.mediaType === 'IMAGE') ?? p.images.find((m) => m.mediaType === 'IMAGE');
  return {
    id: String(p.id),
    sku: p.sku,
    name: p.name,
    type: p.productType ?? '',
    category: p.categorySlug,
    metal: (v ? `${v.purityName ?? ''} ${v.metalTypeName ?? ''}`.trim() : '') as Metal,
    weightGrams: v?.metalWeight ?? 0,
    price: v?.sellingPrice ? Math.round(v.sellingPrice / rate) : 0,
    compareAtPrice: v?.compareAtPrice ? Math.round(v.compareAtPrice / rate) : null,
    status: p.status,
    badge: p.badge ?? '',
    description: p.description ?? '',
    images: primary ? [primary.imageUrl, ...p.images.filter((m) => m !== primary && m.mediaType === 'IMAGE').map((m) => m.imageUrl)] : [],
    tags: p.tags,
    stockValue: p.variants.reduce((s, x) => s + (x.stock ?? 0) * Math.round((x.sellingPrice ?? 0) / rate), 0),
    stock: p.variants.reduce((s, x) => s + (x.stock ?? 0), 0),
    lowStockThreshold: v?.lowStockThreshold ?? 2,
    specs: { diamondShape: v?.diamondShape ?? '', caratWeight: v?.diamondWeight ?? null, diamondColor: v?.diamondColour ?? '', diamondClarity: v?.diamondClarity ?? '', ringSizes: [] },
    createdAt: '',
    updatedAt: '',
  };
}

const draftOf = (p: AdminProduct): AdminProductDraft => ({ ...p, seo: p.seo ? { urlSlug: p.seo.urlSlug, seoTitle: p.seo.seoTitle, metaDescription: p.seo.metaDescription, metaKeywords: p.seo.metaKeywords, canonicalUrl: p.seo.canonicalUrl } : null });
export const toDraft = draftOf;

/**
 * The older one-line product view used by Dashboard, Inventory, Categories and Reports.
 * update() supports `stock` (set on the first variant) and `status`; remove() archives.
 */
export const productService: Resource<Product> = {
  list: async () => {
    const [list, rate] = await Promise.all([adminProducts.list(), usdRate()]);
    return list.map((p) => toSummary(p, rate));
  },
  get: async (id) => {
    try {
      return toSummary(await adminProducts.get(id), await usdRate());
    } catch {
      return null;
    }
  },
  create: async () => {
    throw new Error('Add products with Products → Add product.');
  },
  update: async (id, patch) => {
    const p = await adminProducts.get(id);
    const draft = draftOf(p);
    if (patch.status) draft.status = patch.status;
    if (typeof patch.stock === 'number' && draft.variants[0]) {
      const others = draft.variants.slice(1).reduce((s, v) => s + v.stock, 0);
      draft.variants[0] = { ...draft.variants[0], stock: Math.max(0, patch.stock - others) };
    }
    // send only what changed: no photos or SEO, so they stay as they are
    const saved = await adminProducts.update(p.id, { ...draft, seo: null }, true);
    return toSummary(saved, await usdRate());
  },
  remove: (id) => adminProducts.archive(Number(id)),
};
