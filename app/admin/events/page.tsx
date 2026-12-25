import type { Metadata } from 'next';
import { AdminTitle } from '@/components/admin/ui';
import { getEvents } from '@/lib/api';
import { longDate } from '@/lib/format';

export const metadata: Metadata = { title: 'Admin: Events' };

export default async function AdminEventsPage() {
  const events = await getEvents();
  return (
    <>
      <AdminTitle title="Events">Read-only until the backend is connected.</AdminTitle>
      <div className="panel overflow-x-auto">
        <table className="w-full min-w-[36rem] text-left text-sm">
          <thead className="border-b border-line"><tr>{['Title', 'Date', 'Venue'].map((h) => <th key={h} className="p-4">{h}</th>)}</tr></thead>
          <tbody>
            {events.map((e) => (
              <tr key={e.id} className="border-b border-line"><td className="p-4 font-bold">{e.title}</td><td className="p-4 whitespace-nowrap">{longDate(e.date)}</td><td className="p-4">{e.location}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
