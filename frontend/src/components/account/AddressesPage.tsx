import AccountShell from './AccountShell';
import AddressBook from './AddressBook';

export default function AddressesPage() {
  return (
    <AccountShell title="My Addresses">
      <AddressBook />
    </AccountShell>
  );
}
