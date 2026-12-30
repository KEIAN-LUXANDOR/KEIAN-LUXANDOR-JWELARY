'use client';

import { useEffect, useState } from 'react';
import { getSiteImages, saveSiteImages } from '@/lib/api/admin/siteImages';
import { errorText } from '@/lib/api/admin/errorText';
import type { SiteImages } from '@/lib/shop/siteImages';

/** The website pictures while they are edited on an Admin → Pages screen. */
export default function useSiteImages() {
  const [saved, setSaved] = useState<SiteImages>({});
  const [images, setImages] = useState<SiteImages>({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [uploads, setUploads] = useState(0);

  useEffect(() => {
    let alive = true;
    getSiteImages()
      .then((list) => {
        if (!alive) return;
        setSaved(list);
        setImages(list);
      })
      .catch((e) => alive && setLoadError(errorText(e)))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, []);

  const changes: SiteImages = {};
  new Set([...Object.keys(saved), ...Object.keys(images)]).forEach((key) => {
    if ((images[key] ?? '') !== (saved[key] ?? '')) changes[key] = images[key] ?? '';
  });

  return {
    images,
    set: (key: string, url: string) => setImages((i) => ({ ...i, [key]: url })),
    changed: Object.keys(changes).length > 0,
    uploading: uploads > 0,
    onUploading: (step: 1 | -1) => setUploads((n) => n + step),
    loading,
    loadError,
    save: async () => {
      if (!Object.keys(changes).length) return;
      const now = await saveSiteImages(changes);
      setSaved(now);
      setImages(now);
    },
  };
}

/** Asks before leaving the page with unsaved changes. */
export function useLeaveWarning(on: boolean) {
  useEffect(() => {
    if (!on) return undefined;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [on]);
}
