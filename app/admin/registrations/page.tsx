import type { Metadata } from 'next';
import { AdminTitle } from '@/components/admin/ui';
import EmptyState from '@/components/ui/EmptyState';

export const metadata: Metadata = { title: 'Admin: Registrations' };

export default function AdminRegistrationsPage() {
  return (
    <>
      <AdminTitle title="Registrations" />
      <EmptyState title="No registrations to show" message="Registration records and hostel assignment need the backend, which is not connected." />
    </>
  );
}
