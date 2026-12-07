import CollectionPage from '@/components/catalog/CollectionPage';
import { jewelleryTypeQuery } from '@/components/catalog/categoryService';
import { JEWELLERY_TYPES } from '@/components/catalog/categoryConfig';

const category = JEWELLERY_TYPES.bracelets;

// Shown at: /bracelets  (products from GET /api/products?tag=bracelets)
export default function BraceletsPage() {
  return (
    <CollectionPage
      title={category.title}
      crumbs={[{ label: 'Shop', to: '/shop' }, { label: category.title }]}
      query={jewelleryTypeQuery(category.id)}
    />
  );
}
