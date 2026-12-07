import CollectionPage from '@/components/catalog/CollectionPage';
import { metalCategoryQuery } from '@/components/catalog/categoryService';
import { METAL_CATEGORIES } from '@/components/catalog/categoryConfig';

const category = METAL_CATEGORIES.silver;

// Shown at: /diamond-silver
export default function DiamondSilverPage() {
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
