import AccountShell from '@/components/account/AccountShell';
import AddressBook from '@/components/account/AddressBook';

export default function AddressesPage() {
  return (
    <AccountShell title="My Addresses">
      <AddressBook />
    </AccountShell>
  );
}
