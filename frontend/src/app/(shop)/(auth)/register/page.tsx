// PAGE: RegisterPage  →  src/components/auth/RegisterPage.tsx  (this file only sets the address and title)
import type { Metadata } from 'next';
import RegisterPage from '@/components/auth/RegisterPage';

export const metadata: Metadata = { robots: { index: false, follow: true }, title: 'Create Account' };

// Address: /register
export default async function Page({ searchParams }: PageProps<'/register'>) {
  const raw = (await searchParams).next;
  return <RegisterPage next={Array.isArray(raw) ? raw[0] : raw} />;
}
