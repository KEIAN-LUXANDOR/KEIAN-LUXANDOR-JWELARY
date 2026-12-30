'use client';

import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import PageHeader from '@/components/admin/common/PageHeader';
import Card from '@/components/admin/common/Card';
import Button from '@/components/admin/buttons/Button';
import { NumberField, TextAreaField, TextField } from '@/components/admin/forms/Field';
import Toggle from '@/components/admin/forms/Toggle';
import PhotoField from '@/components/admin/forms/PhotoField';
import SearchInput from '@/components/admin/forms/SearchInput';
import ProductThumb from '@/components/admin/common/ProductThumb';
import { StatusBadge } from '@/components/admin/common/Badge';
import Loading from '@/components/admin/common/Loading';
import { useToast } from '@/components/admin/providers/ToastProvider';
import { productService } from '@/lib/api/admin/products';
import { collectionService, getCollectionProducts, setCollectionProducts, type CollectionInput } from '@/lib/api/admin/collections';
import { errorText } from '@/lib/api/admin/errorText';
import { slugify } from '@/lib/text';
import type { Product } from '@/lib/types/admin';

const EMPTY: CollectionInput = { name: '', slug: '', description: '', imageUrl: '', seoTitle: '', metaDescription: '', active: true, position: 0 };
const isSafeImage = (url: string) => !url || (url.startsWith('/') && !url.startsWith('//')) || url.startsWith('https://');

/** /admin/collections/new and /admin/collections/{id}: details, picture, search text and the products in the collection. */
export default function CollectionEditorPage({ id }: { id?: string }) {
  const router = useRouter();
  const toast = useToast();
  const [values, setValues] = useState<CollectionInput>(EMPTY);
  const [slugEdited, setSlugEdited] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [errors, setErrors] = useState<Partial<Record<keyof CollectionInput, string>>>({});
  const [saveError, setSaveError] = useState('');
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false); // Save waits for a running upload
  const [query, setQuery] = useState('');
  const [onlyChosen, setOnlyChosen] = useState(false);

  useEffect(() => {
    let alive = true;
    Promise.all([productService.list(), id ? collectionService.get(id) : Promise.resolve(null), id ? getCollectionProducts(id) : Promise.resolve([])])
      .then(([list, collection, chosen]) => {
        if (!alive) return;
        setProducts(list);
        if (collection) {
          const { id: _id, productCount: _count, ...input } = collection; // eslint-disable-line @typescript-eslint/no-unused-vars
          setValues(input);
          setSlugEdited(true);
        }
        setSelected(chosen);
      })
      .catch((e) => alive && setLoadError(errorText(e)))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [id]);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter(
      (p) => (!onlyChosen || selected.includes(p.id)) && (!q || `${p.name} ${p.sku} ${p.type} ${p.metal}`.toLowerCase().includes(q)),
    );
  }, [products, query, onlyChosen, selected]);

  const set = <K extends keyof CollectionInput>(key: K, value: CollectionInput[K]) => setValues((v) => ({ ...v, [key]: value }));
  const toggle = (productId: string) => setSelected((s) => (s.includes(productId) ? s.filter((x) => x !== productId) : [...s, productId]));
  const allShownChosen = shown.length > 0 && shown.every((p) => selected.includes(p.id));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const errs: typeof errors = {};
    if (!values.name.trim()) errs.name = 'Enter a name';
    if (!isSafeImage(values.imageUrl.trim())) errs.imageUrl = 'Start with / (a picture on this website) or https://';
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setBusy(true);
    setSaveError('');
    try {
      const input = { ...values, name: values.name.trim(), slug: values.slug.trim(), imageUrl: values.imageUrl.trim() };
      const saved = id ? await collectionService.update(id, input) : await collectionService.create({ ...input, productCount: 0 });
      await setCollectionProducts(saved.id, selected);
      toast(id ? 'Collection saved' : 'Collection added');
      if (!id) router.replace(`/admin/collections/${saved.id}`);
      else setValues((v) => ({ ...v, slug: saved.slug }));
    } catch (error) {
      setSaveError(errorText(error));
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <Loading />;
  if (loadError) return <p className="field-error">Couldn’t load: {loadError}</p>;

  return (
    <form onSubmit={submit} noValidate>
      <PageHeader
        title={id ? `Edit ${values.name || 'collection'}` : 'Add collection'}
        description={values.slug ? `Website page: /collections/${values.slug}` : 'The web address is made from the name.'}
        back={{ href: '/admin/collections', label: 'Collections' }}
        actions={
          <Button type="submit" loading={busy} disabled={uploading}>
            Save
          </Button>
        }
      />
      {saveError && <p className="field-error">Not saved: {saveError}</p>}

      <div className="grid-3">
        <div className="form-stack">
          <Card title="Details">
            <div className="form-grid">
              <TextField
                id="col-name"
                label="Name"
                value={values.name}
                error={errors.name}
                onChange={(e) => setValues((v) => ({ ...v, name: e.target.value, slug: slugEdited ? v.slug : slugify(e.target.value) }))}
              />
              <TextField
                id="col-slug"
                label="Web address"
                value={values.slug}
                hint={`/collections/${values.slug || '…'}${id ? ' — changing it also updates menu links to this collection' : ''}`}
                onChange={(e) => {
                  setSlugEdited(true);
                  set('slug', slugify(e.target.value));
                }}
              />
              <TextAreaField id="col-desc" label="Description" hint="Shown under the title on the collection page." value={values.description} onChange={(e) => set('description', e.target.value)} full />
              <PhotoField
                id="col-image"
                label="Picture (optional)"
                value={values.imageUrl}
                error={errors.imageUrl}
                hint="Shown when the page is shared (WhatsApp, Instagram …)"
                onChange={(url) => set('imageUrl', url)}
                onBusy={setUploading}
                full
              />
            </div>
          </Card>

          <Card
            title={`Products in this collection (${selected.length})`}
            actions={
              <span className="row-actions">
                <Toggle checked={onlyChosen} onChange={setOnlyChosen} label="Only chosen" />
              </span>
            }
          >
            <div className="picker-toolbar">
              <SearchInput value={query} onChange={setQuery} placeholder="Search by name, SKU, type or metal" />
              <Button
                variant="secondary"
                size="sm"
                disabled={!shown.length}
                onClick={() =>
                  setSelected((s) => (allShownChosen ? s.filter((x) => !shown.some((p) => p.id === x)) : [...new Set([...s, ...shown.map((p) => p.id)])]))
                }
              >
                {allShownChosen ? 'Remove all shown' : `Add all shown (${shown.length})`}
              </Button>
            </div>
            <ul className="product-picker" aria-label="Products">
              {shown.map((p) => {
                const on = selected.includes(p.id);
                return (
                  <li key={p.id}>
                    <label className={`product-picker__row ${on ? 'is-on' : ''}`}>
                      <input type="checkbox" checked={on} onChange={() => toggle(p.id)} />
                      <ProductThumb src={p.images?.[0]} alt="" />
                      <span className="product-picker__text">
                        <span className="cell-title">{p.name}</span>
                        <span className="cell-sub">{[p.sku, p.type].filter(Boolean).join(' · ')}</span>
                      </span>
                      {p.status !== 'active' && <StatusBadge status={p.status} />}
                    </label>
                  </li>
                );
              })}
              {!shown.length && <li className="muted product-picker__empty">No products match.</li>}
            </ul>
          </Card>
        </div>

        <div className="form-stack">
          <Card title="Website">
            <div className="form-grid">
              <div className="field field--full">
                <Toggle checked={values.active} onChange={(v) => set('active', v)} label="Shown on the website" />
              </div>
              <NumberField id="col-position" label="Order" hint="Lower numbers first in lists" value={values.position} min={0} onValueChange={(v) => set('position', v ?? 0)} full />
            </div>
          </Card>
          <Card title="Search engines (optional)">
            <div className="form-grid">
              <TextField id="col-seo-title" label="Page title" value={values.seoTitle} maxLength={100} hint="Empty = the collection name" onChange={(e) => set('seoTitle', e.target.value)} full />
              <TextAreaField id="col-seo-desc" label="Description for Google" value={values.metaDescription} maxLength={300} hint="Empty = the description above" onChange={(e) => set('metaDescription', e.target.value)} full />
            </div>
          </Card>
        </div>
      </div>
    </form>
  );
}
