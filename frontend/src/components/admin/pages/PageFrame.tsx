'use client';

import { useState, type ReactNode } from 'react';
import PageHeader from '@/components/admin/common/PageHeader';
import Button from '@/components/admin/buttons/Button';
import Loading from '@/components/admin/common/Loading';
import { useToast } from '@/components/admin/providers/ToastProvider';
import { errorText } from '@/lib/api/admin/errorText';
import { useLeaveWarning } from './useSiteImages';

interface PageFrameProps {
  title: string;
  description: string;
  loading: boolean;
  loadError: string;
  changed: boolean;
  uploading: boolean;
  save: () => Promise<void>;
  children: ReactNode;
}

/** The shared frame of Admin → Pages → Header, Home Page and Footer: title, one Save button, messages. */
export default function PageFrame({ title, description, loading, loadError, changed, uploading, save, children }: PageFrameProps) {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState('');
  useLeaveWarning(changed);

  const submit = async () => {
    setBusy(true);
    setFailed('');
    try {
      await save();
      toast('Saved. The website shows it within a minute.');
    } catch (e) {
      setFailed(errorText(e));
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <Loading />;
  if (loadError) return <p className="field-error">Couldn’t load: {loadError}</p>;
  return (
    <>
      <PageHeader
        title={title}
        description={description}
        actions={
          <>
            {changed && <span className="muted">Not saved yet</span>}
            <Button onClick={submit} loading={busy} disabled={!changed || uploading}>
              Save
            </Button>
          </>
        }
      />
      {failed && <p className="field-error" role="alert">Not saved: {failed}</p>}
      <div className="form-stack">{children}</div>
    </>
  );
}
