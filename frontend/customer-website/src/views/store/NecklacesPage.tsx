import CollectionPage from '@/components/catalog/CollectionPage';
import { jewelleryTypeQuery } from '@/components/catalog/categoryService';
import { JEWELLERY_TYPES } from '@/components/catalog/categoryConfig';

const category = JEWELLERY_TYPES.necklaces;

// Shown at: /necklaces  (products from GET /api/products?tag=necklaces)
export default function NecklacesPage() {
  return (
    <CollectionPage
      title={category.title}
      crumbs={[{ label: 'Shop', to: '/shop' }, { label: category.title }]}
      query={jewelleryTypeQuery(category.id)}
    />
  );
}
