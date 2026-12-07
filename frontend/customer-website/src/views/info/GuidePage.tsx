import InfoContent from '@/components/common/InfoContent';

// Shown at: /guides/engagement-ring-guide, /guides/choose-a-diamond …
export default function GuidePage({ topic }: { topic: string }) {
  return <InfoContent topic={topic} />;
}
