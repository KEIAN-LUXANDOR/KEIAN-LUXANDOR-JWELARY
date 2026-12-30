import AccountShell from './AccountShell';
import AccountOverview from './AccountOverview';

export default function MyAccountPage() {
  return (
    <AccountShell title="My Account">
      <AccountOverview />
    </AccountShell>
  );
}
