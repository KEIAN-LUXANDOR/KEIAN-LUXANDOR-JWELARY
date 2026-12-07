'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import PageHeader from '@/components/admin/common/PageHeader';
import Loading from '@/components/admin/common/Loading';
import EmptyState from '@/components/admin/common/EmptyState';
import { StatusBadge } from '@/components/admin/common/Badge';
import Button, { ButtonLink } from '@/components/admin/buttons/Button';
import ConfirmDialog from '@/components/admin/modals/ConfirmDialog';
import useRecord from '@/components/admin/hooks/useRecord';
import useResource from '@/components/admin/hooks/useResource';
import { useToast } from '@/components/admin/providers/ToastProvider';
import { formatDateTime } from '@/components/admin/utils/format';
import { productService } from './productService';
import { toInput } from './productUtils';
import ProductForm from './ProductForm';

/** /products/[id] — edit or delete one product. */
export default function EditProduct({ id }: { id: string }) {
  const router = useRouter();
  const toast = useToast();
  const { record: product, loading, found, error, setRecord } = useRecord(productService, id);
  const { items } = useResource(productService);
  const [confirm, setConfirm] = useState(false);

  if (loading) return <Loading />;
  if (!found || !product)
    return <EmptyState icon="alert" title={error ? 'Could not load this product' : 'Product not found'} text={error ?? undefined} action={<ButtonLink href="/admin/products">Back to products</ButtonLink>} />;

  return (
    <>
      <PageHeader
        title={product.name}
        description={`Style #${product.sku} · last saved ${formatDateTime(product.updatedAt)}`}
        back={{ href: '/admin/products', label: 'Products' }}
        actions={<StatusBadge status={product.status} />}
      />
      <ProductForm
        key={product.updatedAt}
        initial={toInput(product)}
        existingSkus={items.filter((p) => p.id !== product.id).map((p) => p.sku)}
        submitLabel="Save changes"
        onCancel={() => router.push('/admin/products')}
        onSubmit={async (values) => {
          const saved = await productService.update(product.id, { ...values, updatedAt: new Date().toISOString() });
          setRecord(saved);
          toast('Changes saved');
        }}
        extraActions={
          <Button variant="ghost" icon="trash" onClick={() => setConfirm(true)}>
            Delete
          </Button>
        }
      />
      <ConfirmDialog
        open={confirm}
        title="Delete product?"
        message={`“${product.name}” will be removed from the store. This can’t be undone.`}
        onClose={() => setConfirm(false)}
        onConfirm={async () => {
          await productService.remove(product.id);
          toast('Product deleted');
          router.push('/admin/products');
        }}
      />
    </>
  );
}
