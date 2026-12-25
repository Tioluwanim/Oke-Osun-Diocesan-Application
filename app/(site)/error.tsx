'use client';

import EmptyState from '@/components/ui/EmptyState';

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="wrap section">
      <EmptyState title="This page did not load" message="Check your connection and try again. If it keeps happening, contact the Diocesan Secretariat.">
        <button type="button" onClick={reset} className="btn btn-crimson">Try again</button>
      </EmptyState>
    </div>
  );
}
