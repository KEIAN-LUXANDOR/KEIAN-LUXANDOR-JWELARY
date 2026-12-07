import type { Metadata } from 'next';
import SpecificationManager from '@/components/admin/specifications/SpecificationManager';

export const metadata: Metadata = { title: 'Specifications' };

// Address: /specifications
export default function Page() {
  return <SpecificationManager />;
}
