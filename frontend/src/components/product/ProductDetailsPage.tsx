import ProductDetails from './ProductDetails';
import type { Product } from '@/lib/types/product';

// Shown at: /product/18k-yellow-gold-diamond-ring-1-29-ct (readable address; old /product/2 links redirect)
// `initialProduct` is loaded on the server; without it (backend unreachable) the browser loads the product.
export default function ProductDetailsPage({ slug, initialProduct }: { slug: string; initialProduct?: Product }) {
  return <ProductDetails key={slug} id={slug} initialProduct={initialProduct} />;
}
