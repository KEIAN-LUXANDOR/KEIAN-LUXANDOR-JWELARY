import type { Product } from '@/components/product/productTypes';

export interface CartItem {
  product: Product;
  qty: number;
  size: string | null; // ring size, when relevant
}
