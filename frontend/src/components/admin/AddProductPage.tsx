'use client';

import { useRouter } from 'next/navigation';
import PageHeader from '@/components/admin/common/PageHeader';
import Loading from '@/components/admin/common/Loading';
import EmptyState from '@/components/admin/common/EmptyState';
import useAsync from '@/lib/admin/hooks/useAsync';
import { useToast } from '@/components/admin/providers/ToastProvider';
import { adminProducts, formOptions } from '@/lib/api/admin/products';
import type { JewelleryRates } from '@/lib/types/adminPricing';
import { arrange, everyMetal, type MetalOption } from '@/lib/admin/products/metalChoice';
import { getJewelleryRates } from '@/lib/api/admin/jewelleryPricing';
import ProductEditor, { emptyDraft, newVariant } from '@/components/admin/products/ProductEditor';

/** A new product starts with every metal ticked; the shop shows 14K yellow gold first. */
const startMetals = (metals: MetalOption[], rates: JewelleryRates | null) =>
  arrange(everyMetal(metals, rates, newVariant()), metals, metals.find((m) => m.purityName === '14K' && m.metalTypeName.startsWith('Yellow'))?.purityId ?? null);

/** /admin/products/add — saved with POST /api/admin/products. */
export default function AddProductPage() {
  const router = useRouter();
  const toast = useToast();
  const { data: products, error } = useAsync('products-for-add', adminProducts.list);
  const { data: rates, loading: ratesLoading } = useAsync('rates-for-add', getJewelleryRates);
  const { data: reference, error: refError } = useAsync('reference-for-add', adminProducts.reference);

  return (
    <>
      <PageHeader title="Add product" back={{ href: '/admin/products', label: 'Products' }} />
      {error || refError ? (
        <EmptyState icon="alert" title="Could not load the product choices" text={error ?? refError ?? ''} />
      ) : !products || !reference || ratesLoading ? (
        <Loading />
      ) : (
        <ProductEditor
          initial={{ ...emptyDraft(), variants: startMetals(formOptions(reference).metals, rates) }}
          options={formOptions(reference)}
          rates={rates}
          existingSkus={products.map((p) => p.sku)}
          submitLabel="Save product"
          onCancel={() => router.push('/admin/products')}
          onSubmit={async (draft) => {
            const created = await adminProducts.create(draft);
            toast('Product saved');
            router.push(`/admin/products/${created.id}`);
          }}
        />
      )}
    </>
  );
}
