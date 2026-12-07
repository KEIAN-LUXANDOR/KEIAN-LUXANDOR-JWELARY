import type { Metadata } from 'next';
import RegisterPage from '@/views/account/RegisterPage';

export const metadata: Metadata = { title: 'Create Account' };

// Address: /register
// The page itself is in src/views/account/RegisterPage.tsx
export default async function Page({ searchParams }: PageProps<'/register'>) {
  const raw = (await searchParams).next;
  return <RegisterPage next={Array.isArray(raw) ? raw[0] : raw} />;
}
