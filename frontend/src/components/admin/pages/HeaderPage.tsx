'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import Card from '@/components/admin/common/Card';
import PageFrame from './PageFrame';
import PictureCard from './PictureCard';
import useSiteImages from './useSiteImages';
import { NAV_MENUS } from '@/config/navigation';
import { getMenu, saveMenu } from '@/lib/api/admin/menus';
import { errorText } from '@/lib/api/admin/errorText';
import { HEADER_LOGO, menuKey } from '@/lib/shop/siteImages';
import type { NavMenu } from '@/lib/types/common';

/**
 * /admin/pages/header — the logo and the picture in each menu.
 * Menu saved in Admin → Menus: its pictures are part of that menu and are saved there. Else: as website pictures.
 */
export default function HeaderPage() {
  const site = useSiteImages();
  const [own, setOwn] = useState<NavMenu[] | null>(null); // the saved menu, null = the built-in one
  const [savedOwn, setSavedOwn] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    let alive = true;
    getMenu('main')
      .then((m) => {
        if (!alive) return;
        setOwn(m?.items ?? null);
        setSavedOwn(JSON.stringify(m?.items ?? null));
      })
      .catch((e) => alive && setLoadError(errorText(e)))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, []);

  const menuChanged = JSON.stringify(own) !== savedOwn;
  const menus = (own ?? NAV_MENUS).filter((m) => m.feature);
  const setOwnPicture = (id: string, url: string) =>
    setOwn((list) => list && list.map((m) => (m.id === id && m.feature ? { ...m, feature: { ...m.feature, image: url || undefined } } : m)));

  const save = async () => {
    await site.save();
    if (own && menuChanged) {
      await saveMenu('main', own);
      setSavedOwn(JSON.stringify(own));
    }
  };

  return (
    <PageFrame
      title="Header"
      description="The logo and the pictures in the main menu."
      loading={loading || site.loading}
      loadError={loadError || site.loadError}
      changed={site.changed || menuChanged}
      uploading={site.uploading}
      save={save}
    >
      <Card title="Logo">
        <div className="picture-grid">
          <PictureCard place={HEADER_LOGO} value={site.images[HEADER_LOGO.key] ?? ''} onChange={(url) => site.set(HEADER_LOGO.key, url)} onUploading={site.onUploading} />
        </div>
      </Card>
      <Card title="Menu pictures">
        <p className="muted">The picture on the right when a customer opens this menu on a computer.</p>
        <div className="picture-grid">
          {menus.map((m) => {
            const key = menuKey(m.id);
            const place = { key, label: m.label, original: own ? undefined : m.feature?.image, hint: 'Tall, about 800 × 1000', ratio: '4 / 5' };
            return (
              <PictureCard
                key={m.id}
                place={place}
                value={own ? m.feature?.image ?? '' : site.images[key] ?? ''}
                onChange={(url) => (own ? setOwnPicture(m.id, url) : site.set(key, url))}
                onUploading={site.onUploading}
                resetLabel={place.original ? undefined : 'Remove'}
              />
            );
          })}
        </div>
      </Card>
      <p className="muted">
        To change the menu names and links, open <Link href="/admin/menus">Header → Menus</Link>.
      </p>
    </PageFrame>
  );
}
