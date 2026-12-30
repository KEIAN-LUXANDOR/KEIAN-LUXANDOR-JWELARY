'use client';

import { useMemo, useState, type FormEvent, type ReactNode } from 'react';
import Card from '@/components/admin/common/Card';
import Badge from '@/components/admin/common/Badge';
import Button from '@/components/admin/buttons/Button';
import IconButton from '@/components/admin/buttons/IconButton';
import PickField from '@/components/admin/forms/PickField';
import TagInput from '@/components/admin/forms/TagInput';
import CollectionTagPicker from './CollectionTagPicker';
import MetalTable from './MetalTable';
import MediaDropzone, { type AddedMedia } from './MediaDropzone';
import PhotoNameGuide from './PhotoNameGuide';
import PhotoField from '@/components/admin/forms/PhotoField';
import Toggle from '@/components/admin/forms/Toggle';
import { autoDescription, isAutoDescription } from '@/lib/admin/products/autoDescription';
import { DESCRIPTION_MAX, autoSeoDescription, autoSeoTitle, isAutoSeo } from '@/lib/admin/products/autoSeo';
import { BADGES, DIAMOND_CLARITIES, DIAMOND_COLOURS, DIAMOND_SHAPES, METAL_COLOURS, sizeChoices, typeChoices } from '@/lib/admin/products/choices';
import { toTag } from '@/lib/admin/products/collectionTags';
import { colourOf, fitsTable } from '@/lib/admin/products/metalChoice';
import { colorInAddress, mainPhotoIndex, type FileColor } from '@/lib/admin/products/mediaFiles';
import { NumberField, SelectField, TextAreaField, TextField } from '@/components/admin/forms/Field';
import { calculatePrice, formatInr } from '@/lib/admin/pricing/calculate';
import { slugify } from '@/lib/text';
import type { JewelleryRates } from '@/lib/types/adminPricing';
import type { AdminMedia, AdminProductDraft, AdminVariant, MediaType, ProductLifecycle, ReferenceOptions } from '@/lib/types/adminProduct';

// Product form for Admin → Products (add and edit). Sends exactly what the backend's AdminProductRequest expects.
// Prices are in rupees (INR), like the backend.

const STATUS_OPTIONS: { value: ProductLifecycle; label: string }[] = [
  { value: 'draft', label: 'Draft (hidden from the website)' },
  { value: 'active', label: 'Active (on the website)' },
  { value: 'archived', label: 'Archived (hidden, kept)' },
];

export const newVariant = (): AdminVariant => ({
  id: null, metalTypeId: null, purityId: null, metalColour: '', size: '', metalWeight: null, diamondPieces: 0, diamondWeight: 0,
  makingCharge: null, sellingPrice: null, compareAtPrice: null, stock: 0, lowStockThreshold: 2, diamondShape: '', diamondColour: '', diamondClarity: '',
  currency: 'INR', priceCalculationMode: 'CALCULATED',
});

export const emptyDraft = (): AdminProductDraft => ({
  sku: '', name: '', shortDescription: '', description: '', categoryId: null, productType: '', badge: '', status: 'draft',
  tags: [], variants: [newVariant()], images: [], seo: { urlSlug: '', seoTitle: '', metaDescription: '', metaKeywords: '', canonicalUrl: '' },
});

const newMedia = (type: MediaType, order: number): AdminMedia => ({ id: null, variantId: null, metalTypeId: null, imageUrl: '', altText: '', displayOrder: order, primary: false, mediaType: type, thumbnailUrl: '' });

type Errors = Record<string, string>;

function validate(d: AdminProductDraft): Errors {
  const e: Errors = {};
  if (!d.name.trim()) e.name = 'Enter the product name';
  if (!d.sku.trim()) e.sku = 'Enter a style number (SKU)';
  if (!d.categoryId) e.category = 'Choose a category';
  if (d.variants.length === 0) e.variants = 'Choose at least one metal';
  d.variants.forEach((v, i) => {
    if (!v.purityId) e[`v${i}.metal`] = 'Choose metal and purity';
    if (v.metalWeight != null && v.metalWeight <= 0) e[`v${i}.weight`] = 'Must be more than 0';
    if (v.priceCalculationMode === 'CALCULATED' && !(v.metalWeight && v.metalWeight > 0)) e[`v${i}.weight`] = 'Needed for a calculated price';
    if (v.priceCalculationMode === 'MANUAL' && (v.sellingPrice == null || v.sellingPrice < 0)) e[`v${i}.price`] = 'Enter the price';
    if (v.compareAtPrice != null && v.priceCalculationMode === 'MANUAL' && v.sellingPrice != null && v.compareAtPrice <= v.sellingPrice) e[`v${i}.compare`] = 'Must be more than the price';
    if ((v.diamondWeight ?? 0) < 0) e[`v${i}.diamonds`] = 'Can’t be negative';
    if (v.stock < 0) e[`v${i}.stock`] = 'Can’t be negative';
  });
  d.images.forEach((m, i) => {
    if (!m.imageUrl.trim()) e[`m${i}`] = m.mediaType === 'VIDEO' ? 'Upload a video or enter its address' : 'Upload a photo or enter its address';
    else if (!/^(\/|https?:\/\/)/.test(m.imageUrl.trim())) e[`m${i}`] = 'Start with / or https://';
  });
  d.images.forEach((m, i) => {
    if (m.metalTypeId && !d.variants.some((v) => v.metalTypeId === m.metalTypeId)) e[`m${i}.color`] = 'The product is not made in this color. Choose another one or remove the photo';
  });
  if (d.images.filter((m) => m.primary).length > 1) e.media = 'Only one main photo';
  if (d.seo && (d.seo.seoTitle || d.seo.metaDescription) && !d.seo.urlSlug.trim()) e.slug = 'Enter the web address';
  return e;
}

export default function ProductEditor({
  initial,
  options,
  rates,
  existingSkus,
  submitLabel,
  onSubmit,
  onCancel,
  extraActions,
}: {
  initial: AdminProductDraft;
  options: ReferenceOptions;
  rates: JewelleryRates | null;
  existingSkus: string[];
  submitLabel: string;
  /** `removedMediaIds` / `removedVariantIds`: saved items the admin removed; the page deletes them after saving. */
  onSubmit: (draft: AdminProductDraft, removedMediaIds: number[], removedVariantIds: number[]) => Promise<void>;
  onCancel: () => void;
  extraActions?: ReactNode;
}) {
  const [d, setD] = useState<AdminProductDraft>(initial);
  // Short description and description write themselves from category, metal, weight and diamonds until someone types their own.
  const [autoText, setAutoText] = useState(() => isAutoDescription(initial.shortDescription, initial, options) && isAutoDescription(initial.description, initial, options));
  const categorySlug = options.categories.find((c) => c.id === d.categoryId)?.slug;
  const written = autoDescription(d, options);
  const shortText = autoText ? written : d.shortDescription ?? '';
  const longText = autoText ? written : d.description ?? '';
  const writeOwn = (patch: { shortDescription?: string; description?: string }) => {
    setD((x) => ({ ...x, shortDescription: shortText, description: longText, ...patch }));
    setAutoText(false);
  };
  // Google title and description write themselves from the name, metal and diamonds until someone types their own.
  const [autoSeo, setAutoSeo] = useState(() => isAutoSeo(initial, options));
  const seoTitle = autoSeo ? autoSeoTitle(d, options) : d.seo?.seoTitle ?? '';
  const seoText = autoSeo ? autoSeoDescription(d, options) : d.seo?.metaDescription ?? '';
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(0); // uploads still running: Save waits for them
  const onUploading = (on: boolean) => setUploading((n) => Math.max(0, n + (on ? 1 : -1)));
  const [removedMedia, setRemovedMedia] = useState<number[]>([]);
  const [removedVariants, setRemovedVariants] = useState<number[]>([]);
  const [everyDetail, setEveryDetail] = useState(!fitsTable(initial.variants)); // one long form per version instead of the metals table
  const table = !everyDetail && fitsTable(d.variants);
  const [slugTouched, setSlugTouched] = useState(Boolean(initial.seo?.urlSlug));

  const set = <K extends keyof AdminProductDraft>(k: K, v: AdminProductDraft[K]) => setD((x) => ({ ...x, [k]: v }));
  const setVariant = (i: number, patch: Partial<AdminVariant>) => setD((x) => ({ ...x, variants: x.variants.map((v, j) => (j === i ? { ...v, ...patch } : v)) }));
  // Colors this product is made in, for the photos; the first version is the one the shop shows first.
  const colors = [...new Map(d.variants.filter((v) => v.metalTypeId).map((v) => [v.metalTypeId, options.metals.find((m) => m.metalTypeId === v.metalTypeId)?.metalTypeName ?? ''])).entries()];
  const firstMetal = options.metals.find((m) => m.purityId === d.variants[0]?.purityId);
  const mainColor = firstMetal ? (colourOf(firstMetal) as FileColor) || null : null;
  const setMedia = (list: AdminMedia[]) => set('images', list);
  // Uploaded files go to the end; the main photo is chosen by mainPhotoIndex when there is none saved yet.
  const addUploaded = (m: AddedMedia) =>
    setD((x) => {
      const metalTypeId = options.metals.find((o) => colourOf(o) === m.color)?.metalTypeId ?? null;
      const images = [...x.images, { ...newMedia(m.mediaType, x.images.length + 1), imageUrl: m.url, thumbnailUrl: m.cover ?? '', metalTypeId }];
      if (x.images.some((i) => i.id && i.primary)) return { ...x, images }; // a saved main photo stays
      const main = mainPhotoIndex(images);
      return { ...x, images: images.map((i, n) => ({ ...i, primary: n === main })) };
    });
  // A pasted link with a color in its name (KLJ001@R-1.png) also fills in "Shown for".
  const setAddress = (i: number, imageUrl: string) => {
    const color = colorInAddress(imageUrl);
    const metalTypeId = color && options.metals.find((o) => colourOf(o) === color)?.metalTypeId;
    setMedia(d.images.map((x, j) => (j === i ? { ...x, imageUrl, ...(metalTypeId ? { metalTypeId } : {}) } : x)));
  };
  const setSeo = (patch: Partial<NonNullable<AdminProductDraft['seo']>>) =>
    setD((x) => ({ ...x, seo: { urlSlug: '', seoTitle: '', metaDescription: '', metaKeywords: '', canonicalUrl: '', ...(x.seo ?? {}), ...patch } }));

  const writeOwnSeo = (patch: { seoTitle?: string; metaDescription?: string }) => {
    setSeo({ seoTitle, metaDescription: seoText, ...patch });
    setAutoSeo(false);
  };

  const metalOptions = useMemo(
    () => [{ value: '', label: 'Choose…' }, ...options.metals.map((m) => ({ value: String(m.purityId), label: `${m.purityName} ${m.metalTypeName}` }))],
    [options.metals],
  );

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    // What is really saved: automatic texts included, and a web address made from the name when the box is empty.
    const seo = { metaKeywords: '', canonicalUrl: '', ...(d.seo ?? {}), urlSlug: d.seo?.urlSlug.trim() || slugify(d.name), seoTitle, metaDescription: seoText };
    const errs = validate({ ...d, seo });
    if (existingSkus.some((s) => s.toLowerCase() === d.sku.trim().toLowerCase())) errs.sku = 'This style number is already used';
    setErrors(errs);
    if (Object.keys(errs).length) {
      document.querySelector('.field--error, .form-errors')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    setBusy(true);
    try {
      // one main photo: if none chosen, the first image becomes the main photo
      const images = d.images.some((m) => m.primary) ? d.images : d.images.map((m, i) => ({ ...m, primary: m.mediaType === 'IMAGE' && i === d.images.findIndex((x) => x.mediaType === 'IMAGE') }));
      await onSubmit({ ...d, seo, shortDescription: shortText, description: longText, images }, removedMedia, removedVariants);
      setRemovedMedia([]);
      setRemovedVariants([]);
    } catch (error) {
      const text = error instanceof Error ? error.message : String(error);
      let message = text;
      try {
        const body = JSON.parse(text) as { detail?: string; message?: string };
        message = body.detail || body.message || text;
      } catch {
        // plain text
      }
      setErrors({ form: message });
    } finally {
      setBusy(false);
    }
  };

  const preview = d.images.find((m) => m.primary && m.mediaType === 'IMAGE') ?? d.images.find((m) => m.mediaType === 'IMAGE');
  const errorCount = Object.keys(errors).length;

  return (
    <form className="grid-3" onSubmit={submit} noValidate>
      <div className="form-stack">
        {errorCount > 0 && (
          <p className="alert alert--error form-errors" role="alert">
            {errors.form ? `Not saved: ${errors.form}` : `Please fix ${errorCount} field${errorCount === 1 ? '' : 's'} marked in red.`}
          </p>
        )}

        <Card title="Product details">
          <div className="form-grid">
            <TextField
              id="p-name"
              label="Name"
              full
              value={d.name}
              error={errors.name}
              onChange={(e) => {
                const name = e.target.value;
                setD((x) => ({ ...x, name, seo: slugTouched ? x.seo : { urlSlug: slugify(name), seoTitle: x.seo?.seoTitle ?? '', metaDescription: x.seo?.metaDescription ?? '', metaKeywords: x.seo?.metaKeywords ?? '', canonicalUrl: x.seo?.canonicalUrl ?? '' } }));
              }}
            />
            <TextField id="p-sku" label="Style # (SKU)" value={d.sku} onChange={(e) => set('sku', e.target.value)} error={errors.sku} hint="Must be unique, e.g. KL-RNG-YG18-012" />
            <PickField id="p-type" label="Type" value={d.productType ?? ''} onChange={(v) => set('productType', v)} choices={typeChoices(categorySlug)} hint="Shown on the website. The list follows the category. “Lab-Grown” is added to the name by itself." />
            <SelectField
              id="p-cat"
              label="Category"
              value={d.categoryId ? String(d.categoryId) : ''}
              onChange={(e) => set('categoryId', e.target.value ? Number(e.target.value) : null)}
              options={[{ value: '', label: 'Choose…' }, ...options.categories.map((c) => ({ value: String(c.id), label: c.name }))]}
              error={errors.category}
            />
            <PickField id="p-badge" label="Badge (optional)" value={d.badge ?? ''} onChange={(v) => set('badge', v)} choices={BADGES} hint="Small label on the product picture" />
            <div className="field field--full">
              <Toggle checked={autoText} onChange={(on) => (on ? setAutoText(true) : writeOwn({}))} label="Write the descriptions automatically" />
              <p className="field__hint">
                {autoText
                  ? written
                    ? 'Follows the category, metal, gold weight and diamonds below. Type in a box to write your own.'
                    : 'Choose a category and a metal below and the sentence appears here.'
                  : 'Your own text. Switch on to replace it with the automatic sentence.'}
              </p>
            </div>
            <TextField id="p-short" label="Short description" full value={shortText} onChange={(e) => writeOwn({ shortDescription: e.target.value })} hint="Also used by Google when there is no Google description" />
            <TextAreaField id="p-desc" label="Description" full value={longText} onChange={(e) => writeOwn({ description: e.target.value })} hint="Shown on the product page under Product Details" />
          </div>
        </Card>

        <Card
          title="Metals, diamonds and prices"
          actions={
            <span className="row-actions" style={{ gap: 8 }}>
              {!table && (
                <Button size="sm" variant="secondary" icon="plus" onClick={() => set('variants', [...d.variants, newVariant()])}>
                  Add version
                </Button>
              )}
              {(table || fitsTable(d.variants)) && (
                <Button size="sm" variant="secondary" onClick={() => setEveryDetail(table)}>
                  {table ? 'Prices per size, two-tone, stock…' : 'Back to the metals table'}
                </Button>
              )}
            </span>
          }
        >
          {errors.variants && <p className="field-error">{errors.variants}</p>}
          {table && (
            <MetalTable
              variants={d.variants}
              metals={options.metals}
              rates={rates}
              blank={newVariant()}
              errors={errors}
              onChange={(variants) => set('variants', variants)}
              onRemoveSaved={(id) => setRemovedVariants((r) => [...r, id])}
              onKeepSaved={(id) => setRemovedVariants((r) => r.filter((x) => x !== id))}
            />
          )}
          {!table && <p className="muted" style={{ marginBottom: 12 }}>
            Each version is one buyable piece (e.g. 14K Yellow Gold, size 6). Prices are in rupees.{' '}
            <strong>Calculated</strong> = price from Admin → Pricing rates when you save; <strong>Manual</strong> = you type it.
          </p>}
          {!table && <div className="variant-list">
            {d.variants.map((v, i) => {
              const metal = options.metals.find((m) => m.purityId === v.purityId);
              const calc = rates && metal ? calculatePrice(rates, { metal: metal.metalTypeName, purity: metal.purityName, metalWeight: v.metalWeight, diamondWeight: v.diamondWeight }) : null;
              return (
                <fieldset key={v.id ?? `new-${i}`} className="variant-card">
                  <legend>
                    Version {i + 1}
                    {metal ? ` · ${metal.purityName} ${metal.metalTypeName}` : ''}
                    {v.id ? '' : ' (new)'}
                  </legend>
                  {d.variants.length > 1 && (
                    <IconButton
                      icon="trash"
                      tone="danger"
                      label={`Remove version ${i + 1}`}
                      className="variant-card__remove"
                      onClick={() => {
                        if (v.id) setRemovedVariants((r) => [...r, v.id as number]);
                        set('variants', d.variants.filter((_, j) => j !== i));
                      }}
                    />
                  )}
                  <div className="form-grid form-grid--3">
                    <SelectField
                      id={`v${i}-metal`}
                      label="Metal and purity"
                      value={v.purityId ? String(v.purityId) : ''}
                      onChange={(e) => {
                        const m = options.metals.find((x) => String(x.purityId) === e.target.value);
                        setVariant(i, { purityId: m?.purityId ?? null, metalTypeId: m?.metalTypeId ?? null, metalTypeName: m?.metalTypeName, purityName: m?.purityName });
                      }}
                      options={metalOptions}
                      error={errors[`v${i}.metal`]}
                    />
                    <PickField id={`v${i}-colour`} label="Metal colour" value={v.metalColour ?? ''} onChange={(x) => setVariant(i, { metalColour: x })} choices={METAL_COLOURS} />
                    <PickField id={`v${i}-size`} label="Size (optional)" value={v.size ?? ''} onChange={(x) => setVariant(i, { size: x })} choices={sizeChoices(categorySlug)} hint="Leave empty when one price fits every size" />
                    <NumberField id={`v${i}-weight`} label="Metal weight (g)" value={v.metalWeight} onValueChange={(x) => setVariant(i, { metalWeight: x })} min={0} step="0.001" error={errors[`v${i}.weight`]} />
                    <NumberField id={`v${i}-pieces`} label="Diamond pieces" value={v.diamondPieces} onValueChange={(x) => setVariant(i, { diamondPieces: x })} min={0} step="1" />
                    <NumberField id={`v${i}-dw`} label="Diamond weight (ct)" value={v.diamondWeight} onValueChange={(x) => setVariant(i, { diamondWeight: x })} min={0} step="0.001" error={errors[`v${i}.diamonds`]} />
                    <PickField id={`v${i}-shape`} label="Diamond shape" value={v.diamondShape ?? ''} onChange={(x) => setVariant(i, { diamondShape: x })} choices={DIAMOND_SHAPES} />
                    <PickField id={`v${i}-dcol`} label="Diamond colour" value={v.diamondColour ?? ''} onChange={(x) => setVariant(i, { diamondColour: x })} choices={DIAMOND_COLOURS} />
                    <PickField id={`v${i}-clar`} label="Diamond clarity" value={v.diamondClarity ?? ''} onChange={(x) => setVariant(i, { diamondClarity: x })} choices={DIAMOND_CLARITIES} />
                  </div>

                  <div className="variant-card__price">
                    <SelectField
                      id={`v${i}-mode`}
                      label="Price"
                      value={v.priceCalculationMode}
                      onChange={(e) => setVariant(i, { priceCalculationMode: e.target.value as AdminVariant['priceCalculationMode'] })}
                      options={[
                        { value: 'CALCULATED', label: 'Calculated from the rates' },
                        { value: 'MANUAL', label: 'Manual (I type the price)' },
                      ]}
                    />
                    {v.priceCalculationMode === 'MANUAL' ? (
                      <NumberField id={`v${i}-price`} label="Selling price (₹)" value={v.sellingPrice} onValueChange={(x) => setVariant(i, { sellingPrice: x })} min={0} step="1" error={errors[`v${i}.price`]} />
                    ) : (
                      <div className="field">
                        <span className="field__label">Price with today’s rates</span>
                        <span className="variant-card__calc">
                          {calc?.ok ? formatInr(calc.price.total) : calc ? calc.reason : metal ? 'Loading rates…' : 'Choose metal and purity'}
                        </span>
                        {calc?.ok && (
                          <span className="field__hint">
                            Metal {formatInr(calc.price.metalCost)} + diamonds {formatInr(calc.price.diamondCost)} + making {formatInr(calc.price.makingCharge)}. Saved price: {v.sellingPrice ? formatInr(v.sellingPrice) : '—'}
                          </span>
                        )}
                      </div>
                    )}
                    <NumberField id={`v${i}-compare`} label="Compare-at price (₹, optional)" value={v.compareAtPrice} onValueChange={(x) => setVariant(i, { compareAtPrice: x })} min={0} step="1" error={errors[`v${i}.compare`]} hint="Shown crossed out. Use only a price you really asked before" />
                    <NumberField id={`v${i}-stock`} label="In stock" value={v.stock} onValueChange={(x) => setVariant(i, { stock: x ?? 0 })} min={0} step="1" error={errors[`v${i}.stock`]} />
                    <NumberField id={`v${i}-low`} label="Low-stock alert at" value={v.lowStockThreshold} onValueChange={(x) => setVariant(i, { lowStockThreshold: x ?? 0 })} min={0} step="1" />
                  </div>
                </fieldset>
              );
            })}
          </div>}
          {options.metals.length === 0 && <p className="muted">No metal and purity choices found. They come from the database (Admin → Specifications).</p>}
          {removedVariants.length > 0 && <p className="muted">{removedVariants.length} saved metal(s) or size(s) will be deleted when you save.</p>}
        </Card>

        <Card
          title="Photos and videos"
          actions={
            <span className="row-actions" style={{ gap: 8 }}>
              <Button size="sm" variant="secondary" icon="plus" onClick={() => setMedia([...d.images, newMedia('IMAGE', d.images.length + 1)])}>
                Add photo by address
              </Button>
              <Button size="sm" variant="secondary" icon="plus" onClick={() => setMedia([...d.images, newMedia('VIDEO', d.images.length + 1)])}>
                Add video by address
              </Button>
            </span>
          }
        >
          <p className="muted" style={{ marginBottom: 12 }}>
            Shown on the product page in this order. Mark one photo as the <strong>main photo</strong> (used on product cards).
          </p>
          <PhotoNameGuide />
          <MediaDropzone name={d.sku.trim()} firstColor={mainColor} onName={(sku) => setD((x) => (x.sku.trim() ? x : { ...x, sku }))} onAdd={addUploaded} onBusy={onUploading} />
          {errors.media && <p className="field-error">{errors.media}</p>}
          {d.images.length === 0 ? (
            <p className="muted">No photos or videos yet.</p>
          ) : (
            <ul className="media-list">
              {d.images.map((m, i) => (
                <li key={m.id ?? `new-${i}`} className="media-row">
                  <div className="media-row__preview">
                    {m.mediaType === 'VIDEO' ? (
                      m.imageUrl ? <video src={m.imageUrl} poster={m.thumbnailUrl || undefined} muted playsInline controls preload="metadata" /> : <span>Video</span>
                    ) : m.imageUrl ? (
                       
                      <img src={m.imageUrl} alt="" />
                    ) : (
                      <span>Photo</span>
                    )}
                  </div>
                  <div className="media-row__fields">
                    <div className="media-row__head">
                      <Badge tone={m.mediaType === 'VIDEO' ? 'info' : 'neutral'}>{m.mediaType === 'VIDEO' ? 'Video' : 'Photo'}</Badge>
                      {m.mediaType === 'IMAGE' && (
                        <label className="check">
                          <input type="radio" name="primary" checked={m.primary} onChange={() => setMedia(d.images.map((x, j) => ({ ...x, primary: j === i })))} />
                          Main photo
                        </label>
                      )}
                      <span className="row-actions">
                        <IconButton icon="arrowUp" label="Move up" disabled={i === 0} onClick={() => setMedia(d.images.map((x, j, a) => (j === i - 1 ? a[i] : j === i ? a[i - 1] : x)))} />
                        <IconButton icon="arrowDown" label="Move down" disabled={i === d.images.length - 1} onClick={() => setMedia(d.images.map((x, j, a) => (j === i + 1 ? a[i] : j === i ? a[i + 1] : x)))} />
                        <IconButton
                          icon="trash"
                          tone="danger"
                          label="Remove"
                          onClick={() => {
                            if (m.id) setRemovedMedia((r) => [...r, m.id as number]);
                            setMedia(d.images.filter((_, j) => j !== i));
                          }}
                        />
                      </span>
                    </div>
                    <TextField id={`m${i}-url`} label={m.mediaType === 'VIDEO' ? 'Video address' : 'Photo address'} value={m.imageUrl} onChange={(e) => setAddress(i, e.target.value)} error={errors[`m${i}`]} placeholder={m.mediaType === 'VIDEO' ? 'For example https://…/KLJ001@Y-3.mp4' : 'For example https://…/KLJ001@Y-1.png'} hint={m.id || m.imageUrl.startsWith('/media/') ? undefined : 'With @Y, @R, @W or @S in the name, “Shown for” is filled in by itself.'} />
                    {m.mediaType === 'VIDEO' && (
                      <PhotoField id={`m${i}-thumb`} label="Cover picture (optional)" name={d.sku.trim() ? `${d.sku.trim()}-cover` : undefined} value={m.thumbnailUrl ?? ''} onBusy={onUploading} onChange={(url) => setMedia(d.images.map((x, j) => (j === i ? { ...x, thumbnailUrl: url } : x)))} />
                    )}
                    {(colors.length > 1 || m.metalTypeId) && (
                      <SelectField
                        id={`m${i}-color`}
                        label="Shown for"
                        value={m.metalTypeId ? String(m.metalTypeId) : ''}
                        onChange={(e) => setMedia(d.images.map((x, j) => (j === i ? { ...x, metalTypeId: e.target.value ? Number(e.target.value) : null } : x)))}
                        options={[{ value: '', label: 'Every color' }, ...colors.map(([id, name]) => ({ value: String(id), label: name })), ...(m.metalTypeId && !colors.some(([id]) => id === m.metalTypeId) ? [{ value: String(m.metalTypeId), label: options.metals.find((o) => o.metalTypeId === m.metalTypeId)?.metalTypeName ?? 'Another color' }] : [])]}
                        error={errors[`m${i}.color`]}
                      />
                    )}
                    <TextField id={`m${i}-alt`} label="Description for screen readers" value={m.altText ?? ''} onChange={(e) => setMedia(d.images.map((x, j) => (j === i ? { ...x, altText: e.target.value } : x)))} placeholder="e.g. 18K yellow gold solitaire ring, side view" />
                  </div>
                </li>
              ))}
            </ul>
          )}
          {removedMedia.length > 0 && <p className="muted">{removedMedia.length} saved item(s) will be deleted when you save.</p>}
        </Card>

        <Card title="Search engines (SEO)">
          <div className="form-grid">
            <TextField
              id="s-slug"
              label="Web address"
              value={d.seo?.urlSlug ?? ''}
              onChange={(e) => {
                setSlugTouched(true);
                setSeo({ urlSlug: slugify(e.target.value) });
              }}
              error={errors.slug}
              hint="keianluxandor.com/product/… — made from the name"
            />
            <TextField id="s-title" label="Page title" value={seoTitle} maxLength={100} onChange={(e) => writeOwnSeo({ seoTitle: e.target.value })} hint="The website adds “| Keian Luxandor”" />
            <div className="field field--full">
              <Toggle checked={autoSeo} onChange={(on) => (on ? setAutoSeo(true) : writeOwnSeo({}))} label="Write the title and Google description automatically" />
              <p className="field__hint">
                {autoSeo ? 'Follows the name, category, metal and diamonds above. Type in a box to write your own.' : 'Your own text. Switch on to replace it with the automatic one.'}
              </p>
            </div>
            <TextAreaField id="s-desc" label="Google description" full value={seoText} maxLength={300} onChange={(e) => writeOwnSeo({ metaDescription: e.target.value })} hint={`${seoText.length} characters. Google shows about ${DESCRIPTION_MAX}.`} />
          </div>
        </Card>
      </div>

      <div className="form-stack">
        <Card title="Status">
          <SelectField id="p-status" label="Visibility" value={d.status} onChange={(e) => set('status', e.target.value as ProductLifecycle)} options={STATUS_OPTIONS} />
        </Card>
        <Card title="Collections and tags">
          <TagInput id="p-tags" label="Tags" values={d.tags} onChange={(v) => set('tags', v)} placeholder="gifts, new-arrivals, bead-strands …" normalize={toTag} />
          <CollectionTagPicker values={d.tags} onChange={(v) => set('tags', v)} />
        </Card>
        <Card title="Main photo">
          <div className="image-preview">
            {preview?.imageUrl ? (
               
              <img src={preview.imageUrl} alt={d.name || 'Main photo'} />
            ) : (
              'No photo yet'
            )}
          </div>
        </Card>
        <div className="form-actions">
          {extraActions}
          <Button variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="submit" loading={busy} disabled={uploading > 0}>
            {submitLabel}
          </Button>
        </div>
      </div>
    </form>
  );
}
