import PageHero from '@/components/common/PageHero';
import RegisterForm from '@/components/auth/RegisterForm';

/** next = where to go after signing in (from ?next=… in the address). */
export default function RegisterPage({ next }: { next?: string }) {
  return (
    <>
      <PageHero title="Create Account" text="Track orders, save addresses and keep your wishlist in one place." crumbs={[{ label: 'Create Account' }]} />
      <section className="section container auth">
        <RegisterForm next={next} />
      </section>
    </>
  );
}
