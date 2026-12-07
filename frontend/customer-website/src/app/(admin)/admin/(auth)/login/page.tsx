import type { Metadata } from 'next';
import AuthCard from '@/components/admin/common/AuthCard';
import LoginForm from '@/components/admin/users/LoginForm';

export const metadata: Metadata = { title: 'Sign in' };

// Address: /login
export default async function LoginPage({ searchParams }: PageProps<'/admin/login'>) {
  const raw = (await searchParams).next;
  const next = (Array.isArray(raw) ? raw[0] : raw) ?? null;
  return (
    <AuthCard title="Admin sign in" text="Manage products, orders and customers.">
      <LoginForm next={next} />
    </AuthCard>
  );
}
