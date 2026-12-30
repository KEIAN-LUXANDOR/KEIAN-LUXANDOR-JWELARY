'use client';

import { useEffect, useMemo, useState } from 'react';
import PageHeader from '@/components/admin/common/PageHeader';
import { StatusBadge } from '@/components/admin/common/Badge';
import Button from '@/components/admin/buttons/Button';
import InboxReply, { REPLY_START } from '@/components/admin/InboxReply';
import { contactLinks } from '@/lib/admin/inbox/reply';
import DataTable, { type Column } from '@/components/admin/tables/DataTable';
import TableToolbar from '@/components/admin/tables/TableToolbar';
import SearchInput from '@/components/admin/forms/SearchInput';
import FilterSelect from '@/components/admin/forms/FilterSelect';
import { SelectField, TextAreaField } from '@/components/admin/forms/Field';
import Modal from '@/components/admin/modals/Modal';
import ConfirmDialog from '@/components/admin/modals/ConfirmDialog';
import { useToast } from '@/components/admin/providers/ToastProvider';
import { inboxChanged } from '@/lib/admin/hooks/useNewInquiries';
import { deleteInquiry, listInquiries, updateInquiry, type Inquiry, type InquiryStatus } from '@/lib/api/admin/inquiries';
import { errorText } from '@/lib/api/admin/errorText';
import { matchesSearch } from '@/lib/text';

const STATUSES: { value: InquiryStatus; label: string }[] = [
  { value: 'new', label: 'New' },
  { value: 'replied', label: 'Replied' },
  { value: 'closed', label: 'Closed' },
];
const received = (iso: string) => new Date(iso).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' });
/** "2026-12-26" → "Sat, Dec 26, 2026", without shifting the day to another time zone. */
const day = (date: string) => new Date(`${date}T00:00`).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
const wish = (i: Inquiry) => [i.meetingType, i.preferredDate && day(i.preferredDate), i.preferredTime].filter(Boolean).join(' · ');
const summary = (i: Inquiry) => (i.kind === 'appointment' ? wish(i) : i.message ?? '');

function InquiryDetail({ item, onSaved, onDelete }: { item: Inquiry; onSaved: (i: Inquiry) => void; onDelete: () => void }) {
  const toast = useToast();
  const [status, setStatus] = useState(item.status);
  const [notes, setNotes] = useState(item.notes ?? '');
  const [busy, setBusy] = useState(false);
  const save = async () => {
    setBusy(true);
    try {
      onSaved(await updateInquiry(item.id, { status, notes }));
      toast('Saved');
    } catch (e) {
      toast(`Not saved: ${errorText(e)}`);
    } finally {
      setBusy(false);
    }
  };
  const [replying, setReplying] = useState(false);
  const [draft, setDraft] = useState(REPLY_START);
  const links = contactLinks(item);
  // Contacting the customer sets the status to Replied; Save keeps it.
  const contacted = () => setStatus((s) => (s === 'new' ? 'replied' : s));
  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(item.email);
      toast('Email address copied');
    } catch {
      toast(item.email);
    }
  };
  if (replying) {
    return <InboxReply item={item} appointment={item.kind === 'appointment' ? wish(item) : null} draft={draft} onDraft={setDraft} onBack={() => setReplying(false)} onContacted={contacted} />;
  }
  return (
    <div className="inquiry">
      <dl className="inquiry__facts">
        <dt>Received</dt>
        <dd>{received(item.createdAt)}</dd>
        <dt>Email</dt>
        <dd>
          {item.email}
        </dd>
        {item.phone && (
          <>
            <dt>Phone</dt>
            <dd>
              {item.phone}
            </dd>
          </>
        )}
        {item.topic && (
          <>
            <dt>Topic</dt>
            <dd>{item.topic}</dd>
          </>
        )}
        {item.kind === 'appointment' && (
          <>
            <dt>Would like</dt>
            <dd>{wish(item)}</dd>
            {item.timeZone && (
              <>
                <dt>Customer’s time zone</dt>
                <dd>{item.timeZone.replace(/_/g, ' ')}</dd>
              </>
            )}
          </>
        )}
      </dl>
      {item.message && <p className="inquiry__message">{item.message}</p>}
      <div>
        <p className="field__label">Contact {item.name}</p>
        <div className="inquiry__reply">
          <Button size="sm" onClick={() => setReplying(true)}>
            Write email reply
          </Button>
          <Button variant="secondary" size="sm" onClick={copyEmail}>
            Copy email address
          </Button>
          {links.call && (
            <a className="btn btn--secondary btn--sm" href={links.call} onClick={contacted}>
              Call
            </a>
          )}
          {links.whatsApp && (
            <a className="btn btn--secondary btn--sm" href={links.whatsApp} target="_blank" rel="noreferrer" onClick={contacted}>
              WhatsApp
            </a>
          )}
        </div>
      </div>
      <SelectField id="inq-status" label="Status" value={status} onChange={(e) => setStatus(e.target.value as InquiryStatus)} options={STATUSES} />
      <TextAreaField id="inq-notes" label="Notes (only your team sees these)" value={notes} maxLength={4000} onChange={(e) => setNotes(e.target.value)} />
      <div className="form-actions">
        <Button variant="danger" onClick={onDelete}>
          Delete
        </Button>
        <Button onClick={save} loading={busy}>
          Save
        </Button>
      </div>
    </div>
  );
}

/** /admin/inbox — messages from Contact Us and "Book an Appointment" (backend AdminInquiryController). */
export default function InboxPage() {
  const toast = useToast();
  const [items, setItems] = useState<Inquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [kind, setKind] = useState('');
  const [status, setStatus] = useState('');
  const [openId, setOpenId] = useState<number | null>(null);
  const [toDelete, setToDelete] = useState<Inquiry | null>(null);

  useEffect(() => {
    let alive = true;
    listInquiries()
      .then((list) => alive && setItems(list))
      .catch((e) => alive && setError(errorText(e)))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, []);

  const rows = useMemo(
    () => items.filter((i) => (!kind || i.kind === kind) && (!status || i.status === status) && (!query || matchesSearch(`${i.name} ${i.email} ${i.phone ?? ''} ${i.topic ?? ''} ${i.message ?? ''}`, query))),
    [items, kind, status, query],
  );
  const opened = items.find((i) => i.id === openId) ?? null;

  const columns: Column<Inquiry>[] = [
    {
      key: 'name',
      header: 'From',
      sortValue: (i) => i.name,
      render: (i) => (
        <div>
          <button type="button" className={`cell-title link ${i.status === 'new' ? 'cell-new' : ''}`} onClick={() => setOpenId(i.id)}>
            {i.name}
          </button>
          <div className="cell-sub">{i.email}</div>
        </div>
      ),
    },
    { key: 'kind', header: 'Type', sortValue: (i) => i.kind, render: (i) => (i.kind === 'appointment' ? 'Appointment' : i.topic || 'Message') },
    { key: 'summary', header: 'Message', render: (i) => <span className="cell-clip">{summary(i)}</span> },
    { key: 'createdAt', header: 'Received', sortValue: (i) => i.createdAt, render: (i) => received(i.createdAt) },
    { key: 'status', header: 'Status', sortValue: (i) => i.status, render: (i) => <StatusBadge status={i.status} /> },
  ];

  return (
    <>
      <PageHeader title="Inbox" description={`${items.filter((i) => i.status === 'new').length} new · messages and appointment requests from the website`} />
      <TableToolbar>
        <SearchInput value={query} onChange={setQuery} placeholder="Name, email or words in the message" label="Search inbox" />
        <FilterSelect label="Type" value={kind} onChange={setKind} options={[{ value: '', label: 'All' }, { value: 'message', label: 'Messages' }, { value: 'appointment', label: 'Appointments' }]} />
        <FilterSelect label="Status" value={status} onChange={setStatus} options={[{ value: '', label: 'Any status' }, ...STATUSES]} />
      </TableToolbar>
      <DataTable
        caption="Inbox"
        columns={columns}
        rows={rows}
        rowKey={(i) => String(i.id)}
        loading={loading}
        error={error}
        initialSort={{ key: 'createdAt', dir: 'desc' }}
        onRowClick={(i) => setOpenId(i.id)}
        emptyTitle="No messages"
        emptyText="Messages from Contact Us and Book an Appointment appear here."
      />
      <Modal open={opened !== null && toDelete === null} onClose={() => setOpenId(null)} title={opened ? `${opened.kind === 'appointment' ? 'Appointment' : 'Message'}: ${opened.name}` : ''} size="lg">
        {opened && (
          <InquiryDetail
            key={opened.id}
            item={opened}
            onSaved={(saved) => {
              setItems((list) => list.map((i) => (i.id === saved.id ? saved : i)));
              setOpenId(null);
              inboxChanged();
            }}
            onDelete={() => setToDelete(opened)}
          />
        )}
      </Modal>
      <ConfirmDialog
        open={toDelete !== null}
        title="Delete this message?"
        message={`The ${toDelete?.kind === 'appointment' ? 'appointment request' : 'message'} from ${toDelete?.name} will be deleted. This can’t be undone.`}
        confirmLabel="Delete"
        danger
        onClose={() => setToDelete(null)}
        onConfirm={async () => {
          if (!toDelete) return;
          try {
            await deleteInquiry(toDelete.id);
            setItems((list) => list.filter((i) => i.id !== toDelete.id));
            setOpenId(null);
            inboxChanged();
            toast('Message deleted');
          } catch (e) {
            toast(`Not deleted: ${errorText(e)}`);
          }
        }}
      />
    </>
  );
}
