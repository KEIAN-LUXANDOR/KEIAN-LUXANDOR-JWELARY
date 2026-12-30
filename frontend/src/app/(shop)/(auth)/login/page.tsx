// PAGE: LoginPage  →  src/components/auth/LoginPage.tsx  (this file only sets the address and title)
import type { Metadata } from 'next';
import LoginPage from '@/components/auth/LoginPage';

export const metadata: Metadata = { robots: { index: false, follow: true }, title: 'Sign In' };

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

// Address: /login  (?next=/checkout, ?reset=1)
export default async function Page({ searchParams }: PageProps<'/login'>) {
  const params = await searchParams;
  return <LoginPage next={first(params.next)} reset={first(params.reset) === '1'} />;
}
