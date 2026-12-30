// PAGE: InventoryPage  →  src/components/admin/InventoryPage.tsx  (this file only sets the address and title)
import type { Metadata } from 'next';
import InventoryPage from '@/components/admin/InventoryPage';

export const metadata: Metadata = { title: 'Inventory' };

// Address: /inventory
export default function Page() {
  return <InventoryPage />;
}
