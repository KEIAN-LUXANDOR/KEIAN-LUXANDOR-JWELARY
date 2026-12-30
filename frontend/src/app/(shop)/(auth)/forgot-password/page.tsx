// PAGE: ForgotPasswordPage  →  src/components/auth/ForgotPasswordPage.tsx
import type { Metadata } from 'next';
import ForgotPasswordPage from '@/components/auth/ForgotPasswordPage';

export const metadata: Metadata = { title: 'Forgot Password', robots: { index: false } };

// Address: /forgot-password
export default function Page() {
  return <ForgotPasswordPage />;
}
