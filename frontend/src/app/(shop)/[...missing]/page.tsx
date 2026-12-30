import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

export const metadata: Metadata = { title: 'Page Not Found' };

// Any shop address that doesn't exist shows the shop's own "page not found" (../not-found.tsx).
// (Needed because the shop and the admin panel have separate layouts.)
export default function MissingPage() {
  notFound();
}
