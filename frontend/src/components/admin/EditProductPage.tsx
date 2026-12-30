'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import PageHeader from '@/components/admin/common/PageHeader';
import Loading from '@/components/admin/common/Loading';
import EmptyState from '@/components/admin/common/EmptyState';
import { StatusBadge } from '@/components/admin/common/Badge';
import Button, { ButtonLink } from '@/components/admin/buttons/Button';
import ConfirmDialog from '@/components/admin/modals/ConfirmDialog';
import useAsync from '@/lib/admin/hooks/useAsync';
import { useToast } from '@/components/admin/providers/ToastProvider';
import { adminProducts, formOptions, toDraft } from '@/lib/api/admin/products';
import { getJewelleryRates } from '@/lib/api/admin/jewelleryPricing';
import type { AdminProduct } from '@/lib/types/adminProduct';
import ProductEditor from '@/components/admin/products/ProductEditor';

/** /admin/products/[id] — edit, archive, restore or delete one product (backend AdminProductController). */
export default function EditProductPage({ id }: { id: string }) {
  const router = useRouter();
  const toast = useToast();
  const [version, setVersion] = useState(0);
  const { data: loaded, error } = useAsync(`product-${id}-${version}`, () => adminProducts.get(id));
  const { data: products } = useAsync('products-for-edit', adminProducts.list);
  const { data: rates } = useAsync('rates-for-edit', getJewelleryRates);
  const { data: reference, error: refError } = useAsync('reference-for-edit', adminProducts.reference);
  const [saved, setSaved] = useState<AdminProduct | null>(null);
  const [confirm, setConfirm] = useState<'archive' | 'delete' | null>(null);
  const product = saved && String(saved.id) === id ? saved : loaded;

  if (error) return <EmptyState icon="alert" title="Could not load this product" text={error} action={<ButtonLink href="/admin/products">Back to products</ButtonLink>} />;
  if (refError) return <EmptyState icon="alert" title="Could not load the product choices" text={refError} />;
  if (!product || !products || !reference) return <Loading />;

  return (
    <>
      <PageHeader
        title={product.name}
        description={`Style #${product.sku} · ${product.categoryName} · ${product.variants.length} variant${product.variants.length === 1 ? '' : 's'} · ${product.images.length} photo/video`}
        back={{ href: '/admin/products', label: 'Products' }}
        actions={<StatusBadge status={product.status} />}
      />
      <ProductEditor
        key={`${product.id}-${version}`}
        initial={toDraft(product)}
        options={formOptions(reference, product)}
        rates={rates}
        existingSkus={products.filter((p) => p.id !== product.id).map((p) => p.sku)}
        submitLabel="Save changes"
        onCancel={() => router.push('/admin/products')}
        onSubmit={async (draft, removedMediaIds, removedVariantIds) => {
          let result = await adminProducts.update(product.id, draft);
          for (const mediaId of removedMediaIds) await adminProducts.deleteMedia(product.id, mediaId);
          for (const variantId of removedVariantIds) await adminProducts.deleteVariant(product.id, variantId);
          if (removedMediaIds.length || removedVariantIds.length) result = await adminProducts.get(product.id);
          setSaved(result);
          setVersion((v) => v + 1);
          toast('Changes saved');
        }}
        extraActions={
          product.status === 'archived' ? (
            <>
              <Button
                variant="secondary"
                onClick={async () => {
                  setSaved(await adminProducts.restore(product.id));
                  setVersion((v) => v + 1);
                  toast('Product restored');
                }}
              >
                Restore
              </Button>
              <Button variant="ghost" icon="trash" onClick={() => setConfirm('delete')}>
                Delete permanently
              </Button>
            </>
          ) : (
            <Button variant="ghost" icon="trash" onClick={() => setConfirm('archive')}>
              Archive
            </Button>
          )
        }
      />
      <ConfirmDialog
        open={confirm === 'archive'}
        title="Archive product?"
        message={`“${product.name}” will be hidden from the website. You can restore it later.`}
        confirmLabel="Archive"
        danger={false}
        onClose={() => setConfirm(null)}
        onConfirm={async () => {
          await adminProducts.archive(product.id);
          toast('Product archived');
          setSaved(null);
          setVersion((v) => v + 1);
        }}
      />
      <ConfirmDialog
        open={confirm === 'delete'}
        title="Delete permanently?"
        message={`“${product.name}”, its variants, photos, videos and SEO will be deleted for good. This can’t be undone.`}
        confirmLabel="Delete permanently"
        onClose={() => setConfirm(null)}
        onConfirm={async () => {
          await adminProducts.deletePermanently(product.id);
          toast('Product deleted');
          router.push('/admin/products');
        }}
      />
    </>
  );
}
