import { notFound } from 'next/navigation';

// Any /admin/... address that doesn't exist shows the admin "page not found" (../not-found.tsx).
export default function MissingAdminPage() {
  notFound();
}
