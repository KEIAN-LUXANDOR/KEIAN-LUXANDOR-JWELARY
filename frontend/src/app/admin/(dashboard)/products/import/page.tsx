// PAGE: ImportProductsPage  →  src/components/admin/ImportProductsPage.tsx  (this file only sets the address and title)
import type { Metadata } from 'next';
import ImportProductsPage from '@/components/admin/ImportProductsPage';

export const metadata: Metadata = { title: 'Import products' };

// Address: /admin/products/import
export default function Page() {
  return <ImportProductsPage />;
}
