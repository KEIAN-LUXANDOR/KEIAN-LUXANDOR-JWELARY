import type { Product } from './product';

export interface CartItem {
  product: Product;
  qty: number;
  size: string | null; // ring size, when relevant
  /** Taken off the website (or no longer made in this metal) since it was added: can't be ordered, not in the total. */
  unavailable?: boolean;
}
