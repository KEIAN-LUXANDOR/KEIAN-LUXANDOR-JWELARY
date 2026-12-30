'use client';

import { useMemo, useState, type FormEvent } from 'react';
import PageHeader from '@/components/admin/common/PageHeader';
import Card from '@/components/admin/common/Card';
import Loading from '@/components/admin/common/Loading';
import EmptyState from '@/components/admin/common/EmptyState';
import { StatusBadge } from '@/components/admin/common/Badge';
import Button from '@/components/admin/buttons/Button';
import IconButton from '@/components/admin/buttons/IconButton';
import Modal from '@/components/admin/modals/Modal';
import ConfirmDialog from '@/components/admin/modals/ConfirmDialog';
import { SelectField, TextField } from '@/components/admin/forms/Field';
import Toggle from '@/components/admin/forms/Toggle';
import PhotoField from '@/components/admin/forms/PhotoField';
import useResource from '@/lib/admin/hooks/useResource';
import useDisclosure from '@/lib/admin/hooks/useDisclosure';
import { useToast } from '@/components/admin/providers/ToastProvider';
import { bannerMedia } from '@/lib/shop/bannerMedia';
import type { Banner, BannerLayout, BannerPlacement } from '@/lib/types/admin';
import { omitId } from '@/lib/admin/utils/object';
import { hasErrors, isBlank, type FormErrors } from '@/lib/validators/common';
import { bannerService } from '@/lib/api/admin/banners';

type BannerInput = Omit<Banner, 'id'>;

const PLACEMENTS: { value: BannerPlacement; label: string; help: string }[] = [
  { value: 'home-hero', label: 'Home — main banner', help: 'The big photo at the top of the home page. The first active banner shows; with none, the website shows its built-in banner.' },
];

const LAYOUTS: { value: BannerLayout; label: string }[] = [
  { value: 'wide', label: 'Text on the left (dark fade), photo on the right' },
  { value: 'full', label: 'Photo fills the banner, text centred at the bottom' },
];

function BannerForm({ initial, onSave, onClose }: { initial: BannerInput; onSave: (b: BannerInput) => Promise<void>; onClose: () => void }) {
  const [v, setV] = useState(initial);
  const [errors, setErrors] = useState<FormErrors<BannerInput>>({});
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(0); // Save waits for running uploads
  const onUploading = (on: boolean) => setUploading((n) => Math.max(0, n + (on ? 1 : -1)));
  const set = <K extends keyof BannerInput>(k: K, value: BannerInput[K]) => setV((x) => ({ ...x, [k]: value }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const errs: FormErrors<BannerInput> = {};
    if (isBlank(v.title)) errs.title = 'Enter a title';
    if (isBlank(v.image)) errs.image = 'Upload a photo or enter its address';
    if (!isBlank(v.ctaLabel) && isBlank(v.ctaLink)) errs.ctaLink = 'Where should the button go?';
    else if (!isBlank(v.ctaLink) && !/^(\/|https?:\/\/)/.test(v.ctaLink)) errs.ctaLink = 'Start with / for a website page, or https://';
    setErrors(errs);
    if (hasErrors(errs)) return;
    setBusy(true);
    try {
      await onSave(v);
      onClose();
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="form-grid" onSubmit={submit} noValidate>
      <TextField id="b-title" label="Heading" value={v.title} onChange={(e) => set('title', e.target.value)} error={errors.title} />
      <TextField id="b-sub" label="Small text above the title" value={v.subtitle} onChange={(e) => set('subtitle', e.target.value)} />
      <TextField id="b-text" label="Line under the heading" value={v.text ?? ''} onChange={(e) => set('text', e.target.value)} hint="e.g. Lab-grown diamonds in 9K, 14K and 18K gold." />
      <SelectField id="b-layout" label="Layout" value={v.layout ?? 'wide'} onChange={(e) => set('layout', e.target.value as BannerLayout)} options={LAYOUTS} />
      <SelectField id="b-place" label="Where it shows" value={v.placement} onChange={(e) => set('placement', e.target.value as BannerPlacement)} options={PLACEMENTS} hint={PLACEMENTS.find((p) => p.value === v.placement)?.help} />
      <PhotoField id="b-img" label="Photo or video" video value={v.image} onChange={(url) => set('image', url)} onBusy={onUploading} error={errors.image} hint="Wide photo, about 2200 × 1100, or an MP4 video (10 to 20 seconds, best under 10 MB)" full />
      <PhotoField id="b-mimg" label="Phone photo or video (optional)" video value={v.mobileImage ?? ''} onChange={(url) => set('mobileImage', url)} onBusy={onUploading} hint="Tall photo, about 800 × 1000, or video. Empty = automatic: the one above is used" full />
      <TextField id="b-cta" label="Button text" value={v.ctaLabel} onChange={(e) => set('ctaLabel', e.target.value)} />
      <TextField id="b-link" label="Button link" value={v.ctaLink} onChange={(e) => set('ctaLink', e.target.value)} error={errors.ctaLink} hint="e.g. /collections/signature" />
      <div className="field field--full">
        <span className="field__label">Preview</span>
        <div className={`banner-preview ${(v.layout ?? 'wide') === 'wide' ? 'banner-preview--wide' : ''}`}>
          {bannerMedia(v.image).photo ? <img src={bannerMedia(v.image).photo} alt="" /> : <span className="banner-preview__empty">{v.image ? 'Video' : 'No photo yet'}</span>}
          <div className="banner-preview__text">
            {v.subtitle && <span className="banner-preview__eyebrow">{v.subtitle}</span>}
            <span className="banner-preview__title">{v.title || 'Heading'}</span>
            {v.text && <span className="banner-preview__line">{v.text}</span>}
            {v.ctaLabel && <span className="banner-preview__btn">{v.ctaLabel}</span>}
          </div>
        </div>
      </div>
      <div className="field--full">
        <Toggle checked={v.active} onChange={(x) => set('active', x)} label="Show on the website" />
      </div>
      <div className="form-actions field--full">
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" loading={busy} disabled={uploading > 0}>
          Save banner
        </Button>
      </div>
    </form>
  );
}

/** /banners — homepage banners, grouped by where they show. */
export default function BannersPage() {
  const { items, loading, error, create, update, remove } = useResource(bannerService);
  const modal = useDisclosure<Banner>();
  const [toDelete, setToDelete] = useState<Banner | null>(null);
  const toast = useToast();

  const groups = useMemo(() => PLACEMENTS.map((p) => ({ ...p, banners: items.filter((b) => b.placement === p.value).sort((a, b) => a.position - b.position) })), [items]);

  const move = async (list: Banner[], index: number, dir: -1 | 1) => {
    const a = list[index];
    const b = list[index + dir];
    if (!a || !b) return;
    await update(a.id, { position: b.position });
    await update(b.id, { position: a.position });
  };

  const editing = modal.item;
  return (
    <>
      <PageHeader
        title="Banners"
        description="The main banner at the top of the home page. The first active banner shows; hide or reorder to change it."
        actions={
          <Button icon="plus" onClick={() => modal.open(null)}>
            Add banner
          </Button>
        }
      />
      {loading ? (
        <Loading />
      ) : error ? (
        <EmptyState icon="alert" title="Could not load banners" text={error} />
      ) : (
        groups.map((g) => (
          <Card key={g.value} title={g.label}>
            <p className="muted" style={{ marginTop: -8, marginBottom: 16 }}>
              {g.help}
            </p>
            {g.banners.length === 0 ? (
              <EmptyState icon="image" title="No banner here yet" />
            ) : (
              <div className="banner-grid">
                {g.banners.map((b, i) => (
                  <article key={b.id} className="banner-card">
                    <div className="banner-card__img">
                      <img src={bannerMedia(b.image).photo} alt="" />
                      <StatusBadge status={b.active ? (i === g.banners.findIndex((x) => x.active) ? 'Live' : 'Scheduled') : 'Inactive'} />
                    </div>
                    <div className="banner-card__body">
                      {b.subtitle && <span className="cell-sub">{b.subtitle}</span>}
                      <h3 className="banner-card__title">{b.title}</h3>
                      {b.ctaLabel && (
                        <span className="cell-sub">
                          Button: {b.ctaLabel} → {b.ctaLink}
                        </span>
                      )}
                    </div>
                    <div className="banner-card__foot">
                      <Toggle checked={b.active} hideLabel label={`Show ${b.title}`} onChange={async (active) => {
                          await update(b.id, { active });
                          toast(active ? 'Banner shown' : 'Banner hidden');
                        }} />
                      <span className="row-actions">
                        <IconButton icon="arrowUp" label="Move earlier" disabled={i === 0} onClick={() => move(g.banners, i, -1)} />
                        <IconButton icon="arrowDown" label="Move later" disabled={i === g.banners.length - 1} onClick={() => move(g.banners, i, 1)} />
                        <IconButton icon="edit" label={`Edit ${b.title}`} onClick={() => modal.open(b)} />
                        <IconButton icon="trash" label={`Delete ${b.title}`} tone="danger" onClick={() => setToDelete(b)} />
                      </span>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </Card>
        ))
      )}
      <Modal open={modal.isOpen} onClose={modal.close} title={editing ? 'Edit banner' : 'Add banner'} size="lg">
        <BannerForm
          key={editing?.id ?? 'new'}
          initial={editing ? omitId(editing) : { title: '', subtitle: '', text: '', image: '', mobileImage: '', layout: 'full', ctaLabel: '', ctaLink: '', placement: 'home-hero', position: items.length + 1, active: true }}
          onClose={modal.close}
          onSave={async (values) => {
            if (editing) await update(editing.id, values);
            else await create({ ...values, position: Math.max(0, ...items.filter((b) => b.placement === values.placement).map((b) => b.position)) + 1 });
            toast(editing ? 'Banner saved' : 'Banner added');
          }}
        />
      </Modal>
      <ConfirmDialog
        open={toDelete !== null}
        title="Delete banner?"
        message={`“${toDelete?.title}” will be removed from the website.`}
        onClose={() => setToDelete(null)}
        onConfirm={async () => {
          if (!toDelete) return;
          await remove(toDelete.id);
          toast('Banner deleted');
        }}
      />
    </>
  );
}
