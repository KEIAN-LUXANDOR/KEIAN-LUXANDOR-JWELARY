import CollectionPage from './CollectionPage';
import { jewelleryTypeQuery } from '@/lib/api/categories';
import { JEWELLERY_TYPES } from '@/config/categories';

const category = JEWELLERY_TYPES.rings;

// Shown at: /rings  (products from GET /api/products?tag=rings)
export default function RingsPage() {
  return (
    <CollectionPage
      title={category.title}
      crumbs={[{ label: 'Shop', to: '/shop' }, { label: category.title }]}
      query={jewelleryTypeQuery(category.id)}
    />
  );
}
