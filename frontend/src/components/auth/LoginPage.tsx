import AuthLayout from './AuthLayout';
import LoginForm from './LoginForm';

/** next = where to go after signing in (from ?next=…). reset = shown after a password reset (?reset=1). */
export default function LoginPage({ next, reset }: { next?: string; reset?: boolean }) {
  return (
    <AuthLayout title="Sign in" text="Sign in to see your orders, saved addresses and wishlist.">
      <LoginForm next={next} notice={reset ? 'Your password has been changed. Please sign in with your new password.' : undefined} />
    </AuthLayout>
  );
}
