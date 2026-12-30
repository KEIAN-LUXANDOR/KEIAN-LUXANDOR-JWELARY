import Link from 'next/link';
import PageHero from '@/components/common/PageHero';
import { getSiteMenus } from '@/lib/server/siteContent';

export default async function SitemapPage() {
  const { main } = await getSiteMenus(); // from Admin → Menus
  return (
    <>
      <PageHero title="Sitemap" crumbs={[{ label: 'Sitemap' }]} />
      <section className="section container sitemap">
        {main.map((m) => (
          <div key={m.id}>
            <h3>
              <Link href={m.to}>{m.label}</Link>
            </h3>
            <ul>
              {m.columns
                .flatMap((c) => c.links)
                .map((l) => (
                  <li key={l.label + l.to}>
                    <Link href={l.to}>{l.label}</Link>
                  </li>
                ))}
            </ul>
          </div>
        ))}
      </section>
    </>
  );
}
