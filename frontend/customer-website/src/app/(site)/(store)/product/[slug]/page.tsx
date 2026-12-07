import ProductDetailsPage from '@/views/store/ProductDetailsPage';

// Address: /product/1, /product/2 … (the product id from the backend)
// The page itself is in src/views/store/ProductDetailsPage.tsx
export default async function Page({ params }: PageProps<'/product/[slug]'>) {
  const { slug } = await params;
  return <ProductDetailsPage slug={slug} />;
}
