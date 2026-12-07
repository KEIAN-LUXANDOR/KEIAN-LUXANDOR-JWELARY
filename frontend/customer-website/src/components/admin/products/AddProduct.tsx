'use client';

import { useRouter } from 'next/navigation';
import PageHeader from '@/components/admin/common/PageHeader';
import Loading from '@/components/admin/common/Loading';
import useResource from '@/components/admin/hooks/useResource';
import { useToast } from '@/components/admin/providers/ToastProvider';
import { productService } from './productService';
import { emptyProduct } from './productUtils';
import ProductForm from './ProductForm';

/** /products/add */
export default function AddProduct() {
  const router = useRouter();
  const toast = useToast();
  const { items, loading, create } = useResource(productService);

  return (
    <>
      <PageHeader title="Add product" back={{ href: '/admin/products', label: 'Products' }} />
      {loading ? (
        <Loading />
      ) : (
        <ProductForm
          initial={emptyProduct()}
          existingSkus={items.map((p) => p.sku)}
          submitLabel="Save product"
          onCancel={() => router.push('/admin/products')}
          onSubmit={async (values) => {
            const now = new Date().toISOString();
            const created = await create({ ...values, createdAt: now, updatedAt: now });
            toast('Product saved');
            router.push(`/admin/products/${created.id}`);
          }}
        />
      )}
    </>
  );
}
