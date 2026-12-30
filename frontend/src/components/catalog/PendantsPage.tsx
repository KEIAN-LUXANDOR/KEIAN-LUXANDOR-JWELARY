import CollectionPage from './CollectionPage';
import { jewelleryTypeQuery } from '@/lib/api/categories';
import { JEWELLERY_TYPES } from '@/config/categories';

const category = JEWELLERY_TYPES.pendants;

// Shown at: /pendants  (products from GET /api/products?tag=pendants)
export default function PendantsPage() {
  return (
    <CollectionPage
      title={category.title}
      crumbs={[{ label: 'Shop', to: '/shop' }, { label: category.title }]}
      query={jewelleryTypeQuery(category.id)}
    />
  );
}
