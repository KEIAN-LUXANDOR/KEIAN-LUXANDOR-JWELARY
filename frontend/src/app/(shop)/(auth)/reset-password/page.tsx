// PAGE: ResetPasswordPage  →  src/components/auth/ResetPasswordPage.tsx
import type { Metadata } from 'next';
import ResetPasswordPage from '@/components/auth/ResetPasswordPage';

// referrer "no-referrer": the token in the address is never sent to other websites.
export const metadata: Metadata = { title: 'Choose a New Password', robots: { index: false }, referrer: 'no-referrer' };

// Address: /reset-password?token=…
export default async function Page({ searchParams }: PageProps<'/reset-password'>) {
  const raw = (await searchParams).token;
  return <ResetPasswordPage token={Array.isArray(raw) ? raw[0] : raw} />;
}
