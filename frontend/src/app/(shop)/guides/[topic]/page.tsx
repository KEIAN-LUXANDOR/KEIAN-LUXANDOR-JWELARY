// PAGE: GuidePage  →  src/components/info/GuidePage.tsx  (this file only sets the address and title)
import type { Metadata } from 'next';
import GuidePage from '@/components/info/GuidePage';
import { notFound } from 'next/navigation';
import { INFO_PAGES } from '@/config/infoPages';

// Policies have their own addresses; only these are guides.
const GUIDES = ['engagement-ring-guide', 'ring-size-guide', 'choose-a-diamond', 'diamond-clarity'];
const isGuide = (topic: string) => GUIDES.includes(topic);

export async function generateMetadata({ params }: PageProps<'/guides/[topic]'>): Promise<Metadata> {
  const topic = (await params).topic;
  const guide = isGuide(topic) ? INFO_PAGES[topic] : undefined;
  return guide ? { title: guide.title, description: guide.description, alternates: { canonical: `/guides/${topic}` } } : { title: 'Page Not Found' };
}

// Address: /guides/engagement-ring-guide, /guides/choose-a-diamond …
export default async function Page({ params }: PageProps<'/guides/[topic]'>) {
  const { topic } = await params;
  if (!isGuide(topic)) notFound();
  return <GuidePage topic={topic} />;
}
