'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import PageHeader from '@/components/admin/common/PageHeader';
import { ButtonLink } from '@/components/admin/buttons/Button';
import IconButton from '@/components/admin/buttons/IconButton';
import DataTable, { type Column } from '@/components/admin/tables/DataTable';
import ConfirmDialog from '@/components/admin/modals/ConfirmDialog';
import Toggle from '@/components/admin/forms/Toggle';
import ProductThumb from '@/components/admin/common/ProductThumb';
import useResource from '@/lib/admin/hooks/useResource';
import { useToast } from '@/components/admin/providers/ToastProvider';
import { collectionService, type AdminCollection } from '@/lib/api/admin/collections';
import { errorText } from '@/lib/api/admin/errorText';

/** /admin/collections — backend AdminCollectionController (/api/admin/collections). */
export default function CollectionsPage() {
  const { items, loading, error, update, remove } = useResource(collectionService);
  const [toDelete, setToDelete] = useState<AdminCollection | null>(null);
  const toast = useToast();
  const router = useRouter();

  const columns: Column<AdminCollection>[] = [
    {
      key: 'name',
      header: 'Collection',
      sortValue: (c) => c.name,
      render: (c) => (
        <div className="cell-main">
          <ProductThumb src={c.imageUrl || undefined} alt="" />
          <div>
            <div className="cell-title">{c.name}</div>
            <div className="cell-sub">/collections/{c.slug}</div>
          </div>
        </div>
      ),
    },
    { key: 'products', header: 'Products', align: 'right', sortValue: (c) => c.productCount, render: (c) => <span className="num">{c.productCount}</span> },
    { key: 'position', header: 'Order', align: 'right', sortValue: (c) => c.position, render: (c) => <span className="num">{c.position}</span> },
    {
      key: 'active',
      header: 'Shown',
      render: (c) => (
        <Toggle
          checked={c.active}
          hideLabel
          label={`${c.name} shown on the website`}
          onChange={async (active) => {
            try {
              await update(c.id, { active });
              toast(active ? `${c.name} is shown on the website` : `${c.name} is hidden from the website`);
            } catch (e) {
              toast(`Not saved: ${errorText(e)}`);
            }
          }}
        />
      ),
    },
    {
      key: 'actions',
      header: '',
      align: 'right',
      render: (c) => (
        <span className="row-actions">
          <IconButton icon="external" label={`Open ${c.name} on the website`} onClick={() => window.open(`/collections/${c.slug}`, '_blank', 'noopener')} />
          <IconButton icon="edit" label={`Edit ${c.name}`} onClick={() => router.push(`/admin/collections/${c.id}`)} />
          <IconButton icon="trash" label={`Delete ${c.name}`} tone="danger" onClick={() => setToDelete(c)} />
        </span>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title="Collections"
        description="Groups of products with their own page (/collections/…). Add a collection to any menu in Menus."
        actions={
          <ButtonLink href="/admin/collections/new" icon="plus">
            Add collection
          </ButtonLink>
        }
      />
      <DataTable caption="Collections" columns={columns} rows={items} rowKey={(c) => c.id} loading={loading} error={error} />
      <ConfirmDialog
        open={toDelete !== null}
        title="Delete collection?"
        message={`“${toDelete?.name}” will be deleted and its ${toDelete?.productCount ?? 0} products taken out of it (the products themselves stay). Menu links to it will open an empty page until you change them in Menus. This can’t be undone.`}
        confirmLabel="Delete"
        danger
        onClose={() => setToDelete(null)}
        onConfirm={async () => {
          if (!toDelete) return;
          try {
            await remove(toDelete.id);
            toast('Collection deleted');
          } catch (e) {
            toast(`Not deleted: ${errorText(e)}`);
          }
        }}
      />
    </>
  );
}
