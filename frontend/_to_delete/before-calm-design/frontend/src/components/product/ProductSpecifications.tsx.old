import { Fragment } from 'react';
import type { Product } from '@/lib/types/product';
import { specificationRows } from '@/lib/catalog/product';

/** Metal purity, diamond shape, carat weight and other specifications. */
export default function ProductSpecifications({ product, selectedMetal, size }: { product: Product; selectedMetal?: string; size?: string | null }) {
  return (
    <dl className="pdp__specs">
      {specificationRows(product, selectedMetal, size).map((row) => (
        <Fragment key={row.label}>
          <dt>{row.label}</dt>
          <dd>{row.value}</dd>
        </Fragment>
      ))}
    </dl>
  );
}
