// PAGE: ForgotPasswordPage  →  src/components/admin/ForgotPasswordPage.tsx  (this file only sets the address and title)
import type { Metadata } from 'next';
import ForgotPasswordPage from '@/components/admin/ForgotPasswordPage';

export const metadata: Metadata = { title: 'Forgot password' };

// Address: /admin/forgot-password
export default function Page() {
  return <ForgotPasswordPage />;
}
