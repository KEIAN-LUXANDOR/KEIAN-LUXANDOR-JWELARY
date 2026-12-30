import CollectionPage from './CollectionPage';

// Shown at: /shop — every product (GET /api/products, no filter)
export default function ShopPage() {
  return (
    <CollectionPage
      title="Shop All Jewelry"
      description="All our pieces. Filter by metal or price."
      crumbs={[{ label: 'Shop' }]}
      query={{}}
    />
  );
}
