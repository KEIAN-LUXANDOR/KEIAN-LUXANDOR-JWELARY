import CollectionPage from '@/components/catalog/CollectionPage';

// Shown at: /shop — every product (GET /api/products, no filter)
export default function ShopPage() {
  return (
    <CollectionPage
      title="Shop All Jewelry"
      description="Every Keian Luxandor piece in one place — filter by metal or price."
      crumbs={[{ label: 'Shop' }]}
      query={{}}
    />
  );
}
