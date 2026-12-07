import { Fragment } from 'react';
import type { Product } from './productTypes';
import { specificationRows } from './productHelpers';

/** Metal purity, diamond shape, carat weight and other specifications. */
export default function ProductSpecifications({ product, selectedMetal }: { product: Product; selectedMetal?: string }) {
  return (
    <dl className="pdp__specs">
      {specificationRows(product, selectedMetal).map((row) => (
        <Fragment key={row.label}>
          <dt>{row.label}</dt>
          <dd>{row.value}</dd>
        </Fragment>
      ))}
    </dl>
  );
}
