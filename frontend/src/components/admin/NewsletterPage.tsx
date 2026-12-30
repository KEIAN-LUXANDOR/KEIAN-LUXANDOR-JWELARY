'use client';

import { useEffect, useMemo, useState } from 'react';
import PageHeader from '@/components/admin/common/PageHeader';
import Button from '@/components/admin/buttons/Button';
import IconButton from '@/components/admin/buttons/IconButton';
import DataTable, { type Column } from '@/components/admin/tables/DataTable';
import TableToolbar from '@/components/admin/tables/TableToolbar';
import SearchInput from '@/components/admin/forms/SearchInput';
import ConfirmDialog from '@/components/admin/modals/ConfirmDialog';
import { useToast } from '@/components/admin/providers/ToastProvider';
import { deleteSubscriber, listSubscribers, type Subscriber } from '@/lib/api/admin/inquiries';
import { errorText } from '@/lib/api/admin/errorText';
import { downloadCsv } from '@/lib/admin/utils/csv';
import { formatDate } from '@/lib/admin/utils/format';

/** /admin/newsletter — addresses from "Stay in Touch" in the website footer. */
export default function NewsletterPage() {
  const toast = useToast();
  const [items, setItems] = useState<Subscriber[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [toDelete, setToDelete] = useState<Subscriber | null>(null);

  useEffect(() => {
    let alive = true;
    listSubscribers()
      .then((list) => alive && setItems(list))
      .catch((e) => alive && setError(errorText(e)))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, []);

  const rows = useMemo(() => items.filter((s) => s.email.includes(query.trim().toLowerCase())), [items, query]);
  const columns: Column<Subscriber>[] = [
    { key: 'email', header: 'Email', sortValue: (s) => s.email },
    { key: 'createdAt', header: 'Signed up', sortValue: (s) => s.createdAt, render: (s) => formatDate(s.createdAt) },
    { key: 'actions', header: '', align: 'right', render: (s) => <IconButton icon="trash" tone="danger" label={`Remove ${s.email}`} onClick={() => setToDelete(s)} /> },
  ];

  return (
    <>
      <PageHeader
        title="Newsletter"
        description={`${items.length} ${items.length === 1 ? 'person' : 'people'} signed up on the website`}
        actions={
          <Button variant="secondary" icon="download" disabled={!rows.length} onClick={() => downloadCsv('newsletter.csv', ['Email', 'Signed up'], rows.map((s) => [s.email, formatDate(s.createdAt)]))}>
            Download for Excel
          </Button>
        }
      />
      <TableToolbar>
        <SearchInput value={query} onChange={setQuery} placeholder="Search by email" label="Search newsletter" />
      </TableToolbar>
      <DataTable caption="Newsletter" columns={columns} rows={rows} rowKey={(s) => String(s.id)} loading={loading} error={error} initialSort={{ key: 'createdAt', dir: 'desc' }} emptyTitle="Nobody yet" emptyText="Sign-ups from the website footer appear here." />
      <ConfirmDialog
        open={toDelete !== null}
        title="Remove from the newsletter?"
        message={`${toDelete?.email} will be taken off the list. Do this when someone asks to unsubscribe.`}
        confirmLabel="Remove"
        danger
        onClose={() => setToDelete(null)}
        onConfirm={async () => {
          if (!toDelete) return;
          try {
            await deleteSubscriber(toDelete.id);
            setItems((list) => list.filter((s) => s.id !== toDelete.id));
            toast('Removed');
          } catch (e) {
            toast(`Not removed: ${errorText(e)}`);
          }
        }}
      />
    </>
  );
}
