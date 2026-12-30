'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import Card from '@/components/admin/common/Card';
import HomeProducts from './HomeProducts';
import PageFrame from './PageFrame';
import PhoneBanner from './PhoneBanner';
import PictureCard from './PictureCard';
import useSiteImages from './useSiteImages';
import { bannerService } from '@/lib/api/admin/banners';
import { errorText } from '@/lib/api/admin/errorText';
import { getHomeProducts, saveHomeProducts } from '@/lib/api/admin/homePage';
import { productService } from '@/lib/api/admin/products';
import { pickInOrder } from '@/lib/shop/homeProducts';
import { BEADS_PLACE, CATEGORY_PLACES, CRAFT_PLACE, HERO_PLACES, STORY_PLACES, type PicturePlace } from '@/lib/shop/siteImages';
import type { Banner, Product } from '@/lib/types/admin';

/**
 * /admin/pages/home — every picture of the home page, top to bottom, and the products of "Pieces We Love".
 * When a banner from Admin → Banners is showing, its photos are changed; else those of the built-in banner.
 */
export default function HomePage() {
  const site = useSiteImages();
  const [banner, setBanner] = useState<Banner | null>(null);
  const [savedBanner, setSavedBanner] = useState<Banner | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [chosen, setChosen] = useState<string[]>([]);
  const [savedChosen, setSavedChosen] = useState<string[] | null>(null); // null = never chosen
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    let alive = true;
    Promise.all([bannerService.list(), productService.list(), getHomeProducts()])
      .then(([banners, list, ids]) => {
        if (!alive) return;
        // the one the website shows: the first active banner with a photo and a title
        const live = banners.filter((b) => b.placement === 'home-hero' && b.active && b.image && b.title).sort((a, b) => a.position - b.position)[0] ?? null;
        setBanner(live);
        setSavedBanner(live);
        setProducts(list);
        setSavedChosen(ids);
        setChosen(pickInOrder(list, ids ?? []).map((p) => p.id)); // deleted products drop out
      })
      .catch((e) => alive && setLoadError(errorText(e)))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, []);

  const bannerChanged = Boolean(banner && savedBanner && (banner.image !== savedBanner.image || (banner.mobileImage ?? '') !== (savedBanner.mobileImage ?? '')));
  const productsChanged = savedChosen === null ? chosen.length > 0 : chosen.join() !== savedChosen.join();

  const save = async () => {
    await site.save();
    if (banner && bannerChanged) {
      await bannerService.update(banner.id, { image: banner.image, mobileImage: banner.mobileImage ?? '' });
      setSavedBanner(banner);
    }
    if (productsChanged) {
      const ids = await saveHomeProducts(chosen);
      setSavedChosen(ids);
      setChosen(ids);
    }
  };

  const picture = (place: PicturePlace) => (
    <PictureCard key={place.key} place={place} value={site.images[place.key] ?? ''} onChange={(url) => site.set(place.key, url)} onUploading={site.onUploading} />
  );
  const [computerPlace, phonePlace] = HERO_PLACES;
  const computer = banner ? banner.image : site.images.hero ?? '';
  // like on the website: no phone banner of its own → the computer one (or the built-in phone photo with the built-in banner)
  const automatic = computer || phonePlace.original;

  return (
    <PageFrame
      title="Home Page"
      description="The pictures and products of the home page, from top to bottom."
      loading={loading || site.loading}
      loadError={loadError || site.loadError}
      changed={site.changed || bannerChanged || productsChanged}
      uploading={site.uploading}
      save={save}
    >
      <Card title="Main banner">
        <p className="muted">
          The large photo or video at the top. To change its words and button, open <Link href="/admin/banners">Banners</Link>.
        </p>
        <div className="banner-grid">
          {/* A banner from Admin → Banners always needs its computer photo, so there that one can only be changed. */}
          <PictureCard
            place={banner ? { ...computerPlace, original: banner.image } : computerPlace}
            value={banner ? '' : computer}
            onChange={(url) => (banner ? setBanner({ ...banner, image: url }) : site.set('hero', url))}
            onUploading={site.onUploading}
            video
          />
          <PhoneBanner
            place={phonePlace}
            value={banner ? banner.mobileImage ?? '' : site.images.hero_phone ?? ''}
            automatic={automatic}
            onChange={(url) => (banner ? setBanner({ ...banner, mobileImage: url }) : site.set('hero_phone', url))}
            onUploading={site.onUploading}
          />
        </div>
      </Card>
      <Card title="Shop by Category">
        <div className="picture-grid">{CATEGORY_PLACES.map(picture)}</div>
      </Card>
      <Card title="Where to Start (two photos)">
        <div className="picture-grid">{STORY_PLACES.map(picture)}</div>
      </Card>
      <HomeProducts products={products} chosen={chosen} everChosen={savedChosen !== null} onChange={setChosen} />
      <Card title="Our Craft and Bead Strands">
        <div className="picture-grid">
          {picture(CRAFT_PLACE)}
          {picture(BEADS_PLACE)}
        </div>
      </Card>
    </PageFrame>
  );
}
