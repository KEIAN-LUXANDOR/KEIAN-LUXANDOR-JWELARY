'use client';

import { useState, type FormEvent } from 'react';
import PageHeader from '@/components/admin/common/PageHeader';
import Button from '@/components/admin/buttons/Button';
import IconButton from '@/components/admin/buttons/IconButton';
import DataTable, { type Column } from '@/components/admin/tables/DataTable';
import Modal from '@/components/admin/modals/Modal';
import ConfirmDialog from '@/components/admin/modals/ConfirmDialog';
import { TextAreaField, TextField } from '@/components/admin/forms/Field';
import Toggle from '@/components/admin/forms/Toggle';
import useResource from '@/lib/admin/hooks/useResource';
import useDisclosure from '@/lib/admin/hooks/useDisclosure';
import { useToast } from '@/components/admin/providers/ToastProvider';
import type { Category } from '@/lib/types/admin';
import { slugify } from '@/lib/text';
import { hasErrors, isBlank, type FormErrors } from '@/lib/validators/common';
import { categoryService } from '@/lib/api/admin/categories';

type CategoryInput = Pick<Category, 'name' | 'slug' | 'description' | 'active'>;

const message = (error: unknown) => {
  const text = error instanceof Error ? error.message : String(error);
  try {
    const body = JSON.parse(text) as { detail?: string; message?: string };
    return body.detail ?? body.message ?? text;
  } catch {
    return text;
  }
};

function CategoryForm({ initial, takenSlugs, onSave, onClose }: { initial: CategoryInput; takenSlugs: string[]; onSave: (c: CategoryInput) => Promise<void>; onClose: () => void }) {
  const [values, setValues] = useState(initial);
  const [slugEdited, setSlugEdited] = useState(Boolean(initial.slug));
  const [errors, setErrors] = useState<FormErrors<CategoryInput>>({});
  const [saveError, setSaveError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const errs: FormErrors<CategoryInput> = {};
    if (isBlank(values.name)) errs.name = 'Enter a name';
    if (isBlank(values.slug)) errs.slug = 'Enter a web address';
    else if (takenSlugs.includes(values.slug)) errs.slug = 'Another category already uses this address';
    setErrors(errs);
    if (hasErrors(errs)) return;
    setBusy(true);
    setSaveError('');
    try {
      await onSave({ ...values, name: values.name.trim() });
      onClose();
    } catch (error) {
      setSaveError(message(error));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate className="form-grid">
      <TextField
        id="cat-name"
        label="Name"
        value={values.name}
        error={errors.name}
        onChange={(e) => setValues((v) => ({ ...v, name: e.target.value, slug: slugEdited ? v.slug : slugify(e.target.value) }))}
      />
      <TextField
        id="cat-slug"
        label="Web address"
        value={values.slug}
        error={errors.slug}
        hint={`Website page: /collections/${values.slug || '…'}`}
        onChange={(e) => {
          setSlugEdited(true);
          setValues((v) => ({ ...v, slug: slugify(e.target.value) }));
        }}
      />
      <TextAreaField id="cat-desc" label="Description" value={values.description} onChange={(e) => setValues((v) => ({ ...v, description: e.target.value }))} full />
      <div className="field field--full">
        <Toggle checked={values.active} onChange={(active) => setValues((v) => ({ ...v, active }))} label="Active (offered in the product form)" />
      </div>
      {saveError && <p className="field-error field--full">Not saved: {saveError}</p>}
      <div className="form-actions field--full">
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" loading={busy}>
          Save
        </Button>
      </div>
    </form>
  );
}

/** /products/categories — backend AdminCategoryController (/api/admin/categories). */
export default function CategoriesPage() {
  const { items, loading, error, create, update, remove } = useResource(categoryService);
  const modal = useDisclosure<Category>();
  const [toDelete, setToDelete] = useState<Category | null>(null);
  const toast = useToast();

  const columns: Column<Category>[] = [
    {
      key: 'name',
      header: 'Category',
      sortValue: (c) => c.name,
      render: (c) => (
        <div>
          <div className="cell-title">{c.name}</div>
          <div className="cell-sub">/collections/{c.slug}</div>
        </div>
      ),
    },
    { key: 'description', header: 'Description', render: (c) => <span className="muted wrap" style={{ display: 'block' }}>{c.description}</span> },
    { key: 'products', header: 'Products', align: 'right', sortValue: (c) => c.productCount ?? 0, render: (c) => <span className="num">{c.productCount ?? 0}</span> },
    {
      key: 'active',
      header: 'Active',
      render: (c) => (
        <Toggle
          checked={c.active}
          hideLabel
          label={`${c.name} active`}
          onChange={async (active) => {
            try {
              await update(c.id, { active });
              toast(active ? `${c.name} is active` : `${c.name} is hidden from the product form`);
            } catch (e) {
              toast(`Not saved: ${message(e)}`);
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
          <IconButton icon="edit" label={`Edit ${c.name}`} onClick={() => modal.open(c)} />
          <IconButton icon="trash" label={`Delete ${c.name}`} tone="danger" onClick={() => setToDelete(c)} />
        </span>
      ),
    },
  ];

  const editing = modal.item;
  const inUse = toDelete?.productCount ?? 0;

  return (
    <>
      <PageHeader
        title="Categories"
        description="Groups used in the website menu and the product form."
        back={{ href: '/admin/products', label: 'Products' }}
        actions={
          <Button icon="plus" onClick={() => modal.open(null)}>
            Add category
          </Button>
        }
      />
      <DataTable caption="Categories" columns={columns} rows={items} rowKey={(c) => c.id} loading={loading} error={error} />
      <Modal open={modal.isOpen} onClose={modal.close} title={editing ? `Edit ${editing.name}` : 'Add category'}>
        <CategoryForm
          key={editing?.id ?? 'new'}
          initial={editing ? { name: editing.name, slug: editing.slug, description: editing.description, active: editing.active } : { name: '', slug: '', description: '', active: true }}
          takenSlugs={items.filter((c) => c.id !== editing?.id).map((c) => c.slug)}
          onClose={modal.close}
          onSave={async (values) => {
            if (editing) await update(editing.id, values);
            else await create({ ...values, position: items.length + 1 });
            toast(editing ? 'Category saved' : 'Category added');
          }}
        />
      </Modal>
      <ConfirmDialog
        open={toDelete !== null}
        title="Delete category?"
        message={
          inUse
            ? `${inUse} products are in “${toDelete?.name}”. Move them to another category first, or switch the category off.`
            : `“${toDelete?.name}” will be deleted. This can’t be undone.`
        }
        confirmLabel={inUse ? 'OK' : 'Delete'}
        danger={!inUse}
        onClose={() => setToDelete(null)}
        onConfirm={async () => {
          if (!toDelete || inUse) return;
          try {
            await remove(toDelete.id);
            toast('Category deleted');
          } catch (e) {
            toast(`Not deleted: ${message(e)}`);
          }
        }}
      />
    </>
  );
}
