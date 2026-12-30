import AuthCard from '@/components/admin/common/AuthCard';
import ForgotPasswordForm from '@/components/admin/users/ForgotPasswordForm';

// Admin "forgot password" screen.
export default function ForgotPasswordPage() {
  return (
    <AuthCard title="Reset your password" text="Enter your admin email and we’ll send you a reset link.">
      <ForgotPasswordForm />
    </AuthCard>
  );
}
