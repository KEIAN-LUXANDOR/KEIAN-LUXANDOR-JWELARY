import CollectionPage from '@/components/catalog/CollectionPage';
import { metalCategoryQuery } from '@/components/catalog/categoryService';
import { METAL_CATEGORIES } from '@/components/catalog/categoryConfig';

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
