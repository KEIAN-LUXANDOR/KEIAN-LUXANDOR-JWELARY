import AccountShell from '@/components/account/AccountShell';
import ProfileForm from '@/components/account/ProfileForm';

export default function MyAccountPage() {
  return (
    <AccountShell title="My Account">
      <ProfileForm />
    </AccountShell>
  );
}
