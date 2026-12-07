import ProductDetails from '@/components/product/ProductDetails';

// Shown at: /product/1, /product/2 … (the product id from the backend)
export default function ProductDetailsPage({ slug }: { slug: string }) {
  return <ProductDetails key={slug} id={slug} />;
}
