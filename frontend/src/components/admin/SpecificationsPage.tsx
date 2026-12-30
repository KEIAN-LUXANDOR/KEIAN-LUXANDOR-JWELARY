'use client';

import PageHeader from '@/components/admin/common/PageHeader';
import Card from '@/components/admin/common/Card';
import Loading from '@/components/admin/common/Loading';
import EmptyState from '@/components/admin/common/EmptyState';
import useAsync from '@/lib/admin/hooks/useAsync';
import { listSpecifications } from '@/lib/api/admin/specifications';

/** /specifications — the choices used in the product form. Read-only: the backend has no endpoint to change them. */
export default function SpecificationsPage() {
  const { data, loading, error } = useAsync('specifications', listSpecifications);

  return (
    <>
      <PageHeader
        title="Specifications"
        description="The choices used in the product form. Metals, colours and sizes come from your products; diamond lists are the form’s suggestions."
      />
      {loading ? (
        <Loading />
      ) : error || !data ? (
        <EmptyState icon="alert" title="Could not load specifications" text={error ?? ''} />
      ) : (
        <div className="spec-grid">
          {data.map((g) => (
            <Card key={g.id} title={g.name}>
              <p className="muted" style={{ marginBottom: 12 }}>
                {g.description}
              </p>
              <div className="form-actions" style={{ justifyContent: 'flex-start', flexWrap: 'wrap' }}>
                {g.values.length ? (
                  g.values.map((v) => (
                    <span key={v} className="chip" style={{ paddingRight: 10 }}>
                      {v}
                    </span>
                  ))
                ) : (
                  <span className="muted">None yet</span>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}
