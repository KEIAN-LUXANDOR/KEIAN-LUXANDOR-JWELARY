'use client';

import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import PageHeader from '@/components/admin/common/PageHeader';
import Badge from '@/components/admin/common/Badge';
import Card from '@/components/admin/common/Card';
import Loading from '@/components/admin/common/Loading';
import EmptyState from '@/components/admin/common/EmptyState';
import Button, { ButtonLink } from '@/components/admin/buttons/Button';
import { newVariant } from '@/components/admin/products/ProductEditor';
import useAsync from '@/lib/admin/hooks/useAsync';
import { formatInr } from '@/lib/admin/pricing/calculate';
import { colourOf } from '@/lib/admin/products/metalChoice';
import { isHeavyVideo, mainPhotoIndex, readFileName, storedName } from '@/lib/admin/products/mediaFiles';
import { IMPORT_COLUMNS, TEMPLATE_ROWS, inItsColors, linkedMedia, photosFor, readProductFile, type ImportRow } from '@/lib/admin/products/importProducts';
import { downloadCsv } from '@/lib/admin/utils/csv';
import { decodeCsv } from '@/lib/admin/utils/readCsv';
import { isOldXls, isXlsx, xlsxToCsv } from '@/lib/admin/utils/readXlsx';
import { errorText } from '@/lib/api/admin/errorText';
import { getJewelleryRates } from '@/lib/api/admin/jewelleryPricing';
import { IMAGE_ACCEPT, VIDEO_ACCEPT, uploadMedia, videoCover } from '@/lib/api/admin/media';
import { adminProducts, formOptions } from '@/lib/api/admin/products';
import type { AdminMedia } from '@/lib/types/adminProduct';

type Outcome = { ok: true; id: number } | { ok: false; reason: string };

const downloadTemplate = () => downloadCsv('product-import-template.csv', IMPORT_COLUMNS.map((c) => c.heading), TEMPLATE_ROWS);
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

/** "₹43,512 – ₹71,355" */
const priceRange = (prices: number[]) => {
  if (!prices.length) return '—';
  const [low, high] = [Math.min(...prices), Math.max(...prices)];
  return low === high ? formatInr(low) : `${formatInr(low)} – ${formatInr(high)}`;
};

/** /admin/products/import — many products at once from an Excel or CSV file. Each one is saved like in Add product (POST /api/admin/products). */
export default function ImportProductsPage() {
  const { data: products, error } = useAsync('products-for-import', adminProducts.list);
  const { data: rates, loading: ratesLoading } = useAsync('rates-for-import', getJewelleryRates);
  const { data: reference, error: refError } = useAsync('reference-for-import', adminProducts.reference);

  const fileInput = useRef<HTMLInputElement>(null);
  const photoInput = useRef<HTMLInputElement>(null);
  const folderInput = useRef<HTMLInputElement>(null);
  const uploaded = useRef(new Map<File, AdminMedia>()); // photos already sent, so trying again does not send them twice
  const [unreadable, setUnreadable] = useState('');
  const [file, setFile] = useState<{ name: string; text: string } | null>(null);
  const [photos, setPhotos] = useState<File[]>([]);
  const [picked, setPicked] = useState<Record<string, File[]>>({}); // photos chosen for one product, by style number
  const [picking, setPicking] = useState('');
  const rowInput = useRef<HTMLInputElement>(null);
  const [outcomes, setOutcomes] = useState<Record<number, Outcome>>({});
  const [progress, setProgress] = useState<{ done: number; count: number; name: string } | null>(null);
  const [stopped, setStopped] = useState('');

  const result = useMemo(() => {
    if (!file || !products || !reference || ratesLoading) return null;
    return readProductFile(file.text, {
      options: formOptions(reference),
      rates,
      blank: newVariant(),
      usedSkus: products.map((p) => p.sku),
      usedSlugs: products.map((p) => p.seo?.urlSlug ?? '').filter(Boolean),
    });
  }, [file, products, reference, rates, ratesLoading]);

  // Leaving in the middle would stop the import.
  const busy = progress !== null;
  useEffect(() => {
    if (!busy) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [busy]);

  const rows = result?.rows ?? [];
  const waiting = rows.filter((r) => r.draft && !outcomes[r.line]?.ok);
  const wrong = rows.filter((r) => !r.draft).length;
  const added = rows.filter((r) => outcomes[r.line]?.ok).length;
  const matches = new Map(rows.map((r) => [r.line, picked[r.sku]?.length ? { files: inItsColors(r, picked[r.sku]), missing: [] } : photosFor(r, photos)]));
  const usedPhotos = new Set([...matches.values()].flatMap((m) => m.files));
  const secret = photos.filter((p) => readFileName(p.name).isPrivate && p.name !== 'Thumbs.db').length;
  const spare = photos.filter((p) => !usedPhotos.has(p) && !readFileName(p.name).isPrivate);

  const chooseFile = async (f?: File) => {
    if (fileInput.current) fileInput.current.value = ''; // the same file can be chosen again after a correction
    if (!f) return;
    setFile(null);
    setUnreadable('');
    try {
      const bytes = await f.arrayBuffer();
      if (isOldXls(bytes)) throw new Error('old format');
      setFile({ name: f.name, text: isXlsx(bytes) ? await xlsxToCsv(bytes) : decodeCsv(bytes) });
    } catch {
      setUnreadable(`“${f.name}” could not be read. In Excel choose File → Save As → Excel Workbook (.xlsx) without a password, and choose it again.`);
    }
    setOutcomes({});
    setStopped('');
  };

  const send = async (photo: File, sku: string): Promise<AdminMedia> => {
    const before = uploaded.current.get(photo);
    if (before) return before;
    const { color } = readFileName(photo.name);
    const media = await uploadMedia(photo, undefined, storedName(sku, color));
    let cover = '';
    if (media.mediaType === 'VIDEO') {
      const picture = await videoCover(photo);
      if (picture) cover = (await uploadMedia(picture, undefined, `${sku}-cover`).catch(() => null))?.url ?? '';
    }
    const saved: AdminMedia = { id: null, variantId: null, metalTypeId: (color && reference?.metals.find((m) => colourOf(m) === color)?.metalTypeId) || null, imageUrl: media.url, altText: '', displayOrder: 1, primary: false, mediaType: media.mediaType, thumbnailUrl: cover };
    uploaded.current.set(photo, saved);
    return saved;
  };

  const start = async () => {
    setStopped('');
    for (const [i, row] of waiting.entries()) {
      if (!row.draft) continue;
      setProgress({ done: i, count: waiting.length, name: row.name });
      let outcome: Outcome;
      try {
        const images: AdminMedia[] = [];
        for (const photo of matches.get(row.line)?.files ?? []) images.push({ ...(await send(photo, row.sku)), displayOrder: images.length + 1 });
        for (const linked of linkedMedia(row, reference ? formOptions(reference).metals : [])) images.push({ ...linked, displayOrder: images.length + 1 });
        const main = images[mainPhotoIndex(images)];
        outcome = { ok: true, id: (await adminProducts.create({ ...row.draft, images: images.map((m) => ({ ...m, primary: m === main })) })).id };
      } catch (e) {
        outcome = { ok: false, reason: errorText(e) };
      }
      setOutcomes((o) => ({ ...o, [row.line]: outcome }));
      if (!outcome.ok && /signed out|sign in|fetch|network|interrupted/i.test(outcome.reason)) {
        setStopped(`Stopped at “${row.name}”: ${outcome.reason} The products before it are saved. Press the button again to go on.`);
        break;
      }
    }
    setProgress(null);
  };

  const state = (r: ImportRow) => {
    const o = outcomes[r.line];
    if (o?.ok) return <Badge tone="success">Added</Badge>;
    if (o) return <Badge tone="danger">Not saved</Badge>;
    return r.draft ? <Badge tone={r.notes.length || matches.get(r.line)?.missing.length ? 'warning' : 'success'}>Ready</Badge> : <Badge tone="danger">Needs a fix</Badge>;
  };

  return (
    <>
      <PageHeader title="Import products" back={{ href: '/admin/products', label: 'Products' }} description="Add many products at once from an Excel or CSV file: one row for each product." />
      {error || refError ? (
        <EmptyState icon="alert" title="Could not load the product choices" text={error ?? refError ?? ''} />
      ) : !products || !reference || ratesLoading ? (
        <Loading />
      ) : (
        <div className="form-stack">
          <Card title="1. Fill in the template">
            <p className="muted">Download the template, write one product in each row and save it. The example rows (SKU starts with EXAMPLE) are never imported: write your own SKU, for example KLJ001.</p>
            <div className="import-actions">
              {/* A file in public/templates; importProducts.test.ts checks that its columns are the same as IMPORT_COLUMNS. */}
              <a className="btn btn--primary" href="/templates/product-import-template.xlsx" download>
                Download Excel template (.xlsx)
              </a>
              <Button variant="secondary" onClick={downloadTemplate}>
                Download CSV template
              </Button>
            </div>
            <details className="import-guide">
              <summary>What to write in each column</summary>
              <div className="table-scroll">
                <table className="table">
                  <thead>
                    <tr>
                      <th scope="col">Column</th>
                      <th scope="col">Needed?</th>
                      <th scope="col">What to write</th>
                    </tr>
                  </thead>
                  <tbody>
                    {IMPORT_COLUMNS.map((c) => (
                      <tr key={c.key}>
                        <td>{c.heading}</td>
                        <td>{c.need === 'Optional' ? <span className="muted">Optional</span> : <strong>{c.need === 'One of these' ? 'At least one weight' : 'Required'}</strong>}</td>
                        <td>
                          <div className="wrap">{c.help}</div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </details>
          </Card>

          <Card title="2. Choose the file and the photos">
            <div className="import-actions">
              <input ref={fileInput} type="file" accept=".xlsx,.csv,text/csv,.txt" hidden aria-label="Excel or CSV file" onChange={(e) => void chooseFile(e.target.files?.[0])} />
              <Button variant={file ? 'secondary' : 'primary'} disabled={busy} onClick={() => fileInput.current?.click()}>
                {file ? 'Choose another file' : 'Choose Excel or CSV file'}
              </Button>
              <input
                ref={photoInput}
                type="file"
                multiple
                accept={`${IMAGE_ACCEPT},${VIDEO_ACCEPT}`}
                hidden
                aria-label="Photos and videos"
                onChange={(e) => {
                  setPhotos([...(e.target.files ?? [])]);
                  e.target.value = '';
                }}
              />
              <Button variant="secondary" disabled={busy} onClick={() => photoInput.current?.click()}>
                Choose photos
              </Button>
              <input
                ref={folderInput}
                type="file"
                multiple
                hidden
                aria-label="Folder with product folders"
                {...{ webkitdirectory: '' }}
                onChange={(e) => {
                  setPhotos([...(e.target.files ?? [])]);
                  e.target.value = '';
                }}
              />
              <Button variant="secondary" disabled={busy} onClick={() => folderInput.current?.click()}>
                Choose folder
              </Button>
              {file && <span className="muted">{file.name}</span>}
            </div>
            <p className="field__hint">Choose the folder that holds the product folders. Each photo goes to its product by the SKU in its name; color and order are read from names, for example KLJ001@Y-1.png (Y yellow, R rose, W white, S silver). Other photos: press “Add photos” next to the product. Photos can also be added later.</p>
            {photos.length > 0 && (
              <p role="status">
                {photos.filter((p) => !readFileName(p.name).isPrivate).length} photos and videos chosen{secret > 0 && `, ${plural(secret, 'private file')} left out (3D files, drawings, design sheet)`}.
              </p>
            )}
            {unreadable && (
              <p className="alert alert--error" role="alert">
                {unreadable}
              </p>
            )}
            {result?.problem && (
              <p className="alert alert--error" role="alert">
                {result.problem}
              </p>
            )}
            {result && result.unknownColumns.length > 0 && <p className="alert alert--warning">Not used, because the column name is not known: {result.unknownColumns.join(', ')}.</p>}
            {rows.length > 0 && spare.length > 0 && (
              <p className="alert alert--warning">
                {plural(spare.length, 'photo')} without a product: {spare.slice(0, 8).map((p) => p.name).join(', ')}
                {spare.length > 8 ? ' …' : '.'}
              </p>
            )}
          </Card>

          {rows.length > 0 && (
            <Card title="3. Check and add">
              <p role="status">
                {progress
                  ? `Adding ${progress.done + 1} of ${progress.count}: ${progress.name}. Please keep this page open.`
                  : [added && `${plural(added, 'product')} added`, waiting.length && `${plural(waiting.length, 'product')} ready`, wrong && `${plural(wrong, 'row')} to fix in the file`].filter(Boolean).join(' · ')}
              </p>
              <input
                ref={rowInput}
                type="file"
                multiple
                accept={`${IMAGE_ACCEPT},${VIDEO_ACCEPT}`}
                hidden
                aria-label="Photos of one product"
                onChange={(e) => {
                  const files = [...(e.target.files ?? [])];
                  e.target.value = '';
                  if (files.length) setPicked((x) => ({ ...x, [picking]: files }));
                }}
              />
              {progress && <progress className="dropzone__bar" max={progress.count} value={progress.done} aria-label="Import progress" />}
              {stopped && (
                <p className="alert alert--error" role="alert">
                  {stopped}
                </p>
              )}
              <div className="import-actions">
                {(waiting.length > 0 || busy) && (
                  <Button loading={busy} onClick={() => void start()}>
                    Add {plural(progress?.count ?? waiting.length, 'product')}
                  </Button>
                )}
                {added > 0 && !busy && (
                  <ButtonLink href="/admin/products" variant="secondary">
                    See all products
                  </ButtonLink>
                )}
                {wrong > 0 && !busy && <span className="muted">Rows to fix are left out. Correct them in the file and choose it again.</span>}
              </div>
              <div className="table-scroll">
                <table className="table import-table">
                  <thead>
                    <tr>
                      <th scope="col">Row</th>
                      <th scope="col">Product</th>
                      <th scope="col">Metals</th>
                      <th scope="col">Price (₹)</th>
                      <th scope="col">Photos</th>
                      <th scope="col">Saved as</th>
                      <th scope="col">Result</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((r) => {
                      const o = outcomes[r.line];
                      const photo = matches.get(r.line);
                      return (
                        <tr key={r.line}>
                          <td>{r.line}</td>
                          <td>
                            <div className="wrap">{o?.ok ? <Link href={`/admin/products/${o.id}`}>{r.name}</Link> : r.name || '—'}</div>
                            <div className="cell-sub">{r.sku}</div>
                          </td>
                          <td>{r.draft ? r.draft.variants.length : '—'}</td>
                          <td>{r.draft ? priceRange(r.prices) : '—'}</td>
                          <td>
                            {(photo?.files.length ?? 0) + r.photoLinks.length}
                            {r.draft && !o?.ok && (
                              <div>
                                <Button
                                  size="sm"
                                  variant="secondary"
                                  disabled={busy}
                                  aria-label={`${photo?.files.length ? 'Change' : 'Add'} photos of ${r.name}`}
                                  onClick={() => {
                                    setPicking(r.sku);
                                    rowInput.current?.click();
                                  }}
                                >
                                  {photo?.files.length ? 'Change photos' : 'Add photos'}
                                </Button>
                              </div>
                            )}
                          </td>
                          <td>{r.draft ? (r.draft.status === 'active' ? 'Active' : 'Draft') : '—'}</td>
                          <td>
                            {state(r)}
                            <ul className="import-notes">
                              {r.problems.map((t) => (
                                <li key={t} className="field-error">
                                  {t}
                                </li>
                              ))}
                              {o && !o.ok && <li className="field-error">{o.reason}</li>}
                              {!o?.ok && r.draft && r.notes.map((t) => <li key={t}>{t}</li>)}
                              {!o?.ok && r.draft && photo && photo.missing.length > 0 && <li>Photo not chosen: {photo.missing.join(', ')}</li>}
                              {!o?.ok && r.draft && photo?.files.some(isHeavyVideo) && <li>Heavy video, slow for customers. Best under 10 MB</li>}
                              {!o?.ok && r.draft?.status === 'active' && !photo?.files.length && !r.photoLinks.length && <li>Goes on the website without a photo</li>}
                            </ul>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </Card>
          )}
        </div>
      )}
    </>
  );
}
