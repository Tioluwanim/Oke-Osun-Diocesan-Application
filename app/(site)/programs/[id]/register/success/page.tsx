'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import PageHeader from '@/components/ui/PageHeader';
import QRCodeDisplay from '@/components/forms/QRCodeDisplay';
import EmptyState from '@/components/ui/EmptyState';
import type { Registration } from '@/types';

export default function RegistrationPreviewPage() {
  const [registration, setRegistration] = useState<Registration | null>(null);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem('lastRegistration');
      if (raw) setRegistration(JSON.parse(raw));
    } catch { /* storage unavailable: show the empty state */ }
  }, []);

  return (
    <>
      <PageHeader title="Registration preview" intro="Nothing has been saved or sent. You are not yet registered." crumbs={[{ label: 'Events', href: '/events' }, { label: 'Preview' }]} />
      <section className="section">
        <div className="wrap max-w-xl">
          {registration ? <QRCodeDisplay registration={registration} /> : <EmptyState title="No preview on this device" message="Fill in a programme form to see one." />}
          <div className="mt-8 text-center"><Link href="/events#programmes" className="btn btn-line">Back to programmes</Link></div>
        </div>
      </section>
    </>
  );
}
