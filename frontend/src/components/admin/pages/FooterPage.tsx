'use client';

import Link from 'next/link';
import Card from '@/components/admin/common/Card';
import PageFrame from './PageFrame';
import PictureCard from './PictureCard';
import useSiteImages from './useSiteImages';
import { FOOTER_LOGO } from '@/lib/shop/siteImages';

/** /admin/pages/footer — the logo in the footer. Its links are in Admin → Menus → Footer. */
export default function FooterPage() {
  const site = useSiteImages();
  return (
    <PageFrame title="Footer" description="The logo at the bottom of every page." loading={site.loading} loadError={site.loadError} changed={site.changed} uploading={site.uploading} save={site.save}>
      <Card title="Logo">
        <div className="picture-grid">
          <PictureCard place={FOOTER_LOGO} value={site.images[FOOTER_LOGO.key] ?? ''} onChange={(url) => site.set(FOOTER_LOGO.key, url)} onUploading={site.onUploading} />
        </div>
      </Card>
      <p className="muted">
        To change the footer links, open <Link href="/admin/menus?tab=footer">Header → Menus → Footer</Link>.
      </p>
    </PageFrame>
  );
}
