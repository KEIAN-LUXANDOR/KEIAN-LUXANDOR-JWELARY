import CollectionPage from './CollectionPage';
import { jewelleryTypeQuery } from '@/lib/api/categories';
import { JEWELLERY_TYPES } from '@/config/categories';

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
