import AuthCard from '@/components/admin/common/AuthCard';
import LoginForm from '@/components/admin/users/LoginForm';

// Admin sign-in screen. `next` = the admin page to open after signing in.
export default function LoginPage({ next }: { next: string | null }) {
  return (
    <AuthCard title="Admin sign in" text="Manage products, orders and customers.">
      <LoginForm next={next} />
    </AuthCard>
  );
}
