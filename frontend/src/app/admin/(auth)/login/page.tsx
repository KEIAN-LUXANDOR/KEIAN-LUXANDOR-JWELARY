// PAGE: LoginPage  →  src/components/admin/LoginPage.tsx  (this file only sets the address and title)
import type { Metadata } from 'next';
import LoginPage from '@/components/admin/LoginPage';

export const metadata: Metadata = { title: 'Sign in' };

// Address: /admin/login
export default async function Page({ searchParams }: PageProps<'/admin/login'>) {
  const raw = (await searchParams).next;
  const next = (Array.isArray(raw) ? raw[0] : raw) ?? null;
  return <LoginPage next={next} />;
}
