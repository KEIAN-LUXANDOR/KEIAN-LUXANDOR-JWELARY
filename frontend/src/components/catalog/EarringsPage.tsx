import CollectionPage from './CollectionPage';
import { jewelleryTypeQuery } from '@/lib/api/categories';
import { JEWELLERY_TYPES } from '@/config/categories';

const category = JEWELLERY_TYPES.earrings;

// Shown at: /earrings  (products from GET /api/products?tag=earrings)
export default function EarringsPage() {
  return (
    <CollectionPage
      title={category.title}
      crumbs={[{ label: 'Shop', to: '/shop' }, { label: category.title }]}
      query={jewelleryTypeQuery(category.id)}
    />
  );
}
