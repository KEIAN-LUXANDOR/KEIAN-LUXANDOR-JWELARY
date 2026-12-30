/** Most products in the home page row (the same limit as the backend: HomePageSettingsService). */
export const MAX_HOME_PRODUCTS = 24;

/** { productIds: [48, 2] } → ["48", "2"]. null = never chosen in Admin → Pages → Home Page. */
export function readHomeProducts(raw: unknown): string[] | null {
  const ids = (raw as { productIds?: unknown } | null)?.productIds;
  return Array.isArray(ids) ? ids.map(String) : null;
}

/** The chosen products in the chosen order. Hidden or deleted ones are left out. */
export const pickInOrder = <T extends { id: string }>(products: T[], ids: string[]): T[] => ids.flatMap((id) => products.find((p) => p.id === id) ?? []);
