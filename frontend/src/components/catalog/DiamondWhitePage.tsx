import CollectionPage from './CollectionPage';
import { metalCategoryQuery } from '@/lib/api/categories';
import { METAL_CATEGORIES } from '@/config/categories';

const category = METAL_CATEGORIES.white;

// Shown at: /diamond-white
export default function DiamondWhitePage() {
  return (
    <CollectionPage
      title={category.title}
      description={category.description}
      crumbs={[{ label: 'Shop', to: '/shop' }, { label: category.title }]}
      query={metalCategoryQuery(category.id)}
      metal={category.id}
    />
  );
}
