import Link from 'next/link';

interface Crumb {
  label: string;
  to?: string;
}

// Title band with breadcrumbs used on inner pages.
// small: shop, collection and search pages, so the products show sooner.
export default function PageHero({ title, text, crumbs = [], small = false }: { title: string; text?: string; crumbs?: Crumb[]; small?: boolean }) {
  return (
    <section className={`page-hero ${small ? 'page-hero--small' : ''}`}>
      <div className="container">
        {!(small && crumbs.length < 2) && <nav className="breadcrumbs" aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          {crumbs.map((c, i) => (
            // index + label: stays unique even if two crumbs have the same name
            <span key={`${i}-${c.label}`}>
              <span aria-hidden="true">/ </span>
              {c.to ? <Link href={c.to}>{c.label}</Link> : <span aria-current="page">{c.label}</span>}
            </span>
          ))}
        </nav>}
        <h1>{title}</h1>
        {text && <p>{text}</p>}
      </div>
    </section>
  );
}