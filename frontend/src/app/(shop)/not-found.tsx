import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = { title: 'Page Not Found' };

export default function NotFound() {
  return (
    <section className="section container empty-state">
      <p className="eyebrow muted">404</p>
      <h1 className="title-text">We couldn’t find that page.</h1>
      <Link href="/" className="btn">
        Back to Home
      </Link>
    </section>
  );
}
