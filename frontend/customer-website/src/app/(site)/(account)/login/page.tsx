import type { Metadata } from 'next';
import LoginPage from '@/views/account/LoginPage';

export const metadata: Metadata = { title: 'Sign In' };

// Address: /login
// The page itself is in src/views/account/LoginPage.tsx
export default async function Page({ searchParams }: PageProps<'/login'>) {
  const raw = (await searchParams).next;
  return <LoginPage next={Array.isArray(raw) ? raw[0] : raw} />;
}
