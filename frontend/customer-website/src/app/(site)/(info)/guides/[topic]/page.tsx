import type { Metadata } from 'next';
import GuidePage from '@/views/info/GuidePage';
import { INFO_PAGES } from '@/lib/data/infoPages';

export async function generateMetadata({ params }: PageProps<'/guides/[topic]'>): Promise<Metadata> {
  return { title: INFO_PAGES[(await params).topic]?.title ?? 'Guide' };
}

// Address: /guides/engagement-ring-guide, /guides/choose-a-diamond …
// The page itself is in src/views/info/GuidePage.tsx
export default async function Page({ params }: PageProps<'/guides/[topic]'>) {
  const { topic } = await params;
  return <GuidePage topic={topic} />;
}
