import AuthLayout from './AuthLayout';
import RegisterForm from './RegisterForm';

/** next = where to go after creating the account (from ?next=…). */
export default function RegisterPage({ next }: { next?: string }) {
  return (
    <AuthLayout title="Create account" text="Track your orders, save addresses and keep your wishlist in one place.">
      <RegisterForm next={next} />
    </AuthLayout>
  );
}
