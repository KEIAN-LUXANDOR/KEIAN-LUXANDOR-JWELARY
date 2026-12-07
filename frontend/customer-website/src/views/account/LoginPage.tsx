import PageHero from '@/components/common/PageHero';
import LoginForm from '@/components/auth/LoginForm';

/** next = where to go after signing in (from ?next=… in the address). */
export default function LoginPage({ next }: { next?: string }) {
  return (
    <>
      <PageHero title="Sign In" text="Access your orders, addresses and saved pieces." crumbs={[{ label: 'Sign In' }]} />
      <section className="section container auth">
        <LoginForm next={next} />
      </section>
    </>
  );
}
