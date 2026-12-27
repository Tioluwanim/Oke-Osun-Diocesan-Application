import Link from 'next/link';
import type { Event } from '@/types';
import { dayOfMonth, shortMonth } from '@/lib/format';

export default function EventRows({ events }: { events: Event[] }) {
  return (
    <ul className="rows">
      {events.map((e) => (
        <li key={e.id}>
          <Link href={`/events/${e.id}`} className="row-link group grid grid-cols-[4.5rem_1fr] items-baseline gap-4 py-5 sm:grid-cols-[6rem_1fr]">
            <time dateTime={e.date} className="text-center text-crimson">
              <span className="block font-display text-4xl leading-none">{dayOfMonth(e.date)}</span>
              <span className="text-sm font-bold">{shortMonth(e.date)}</span>
            </time>
            <span>
              <span className="block font-display text-2xl leading-tight group-hover:text-crimson">{e.title}</span>
              <span className="text-muted">{e.location}</span>
              {(e.eventStatus === 'cancelled' || e.eventStatus === 'postponed') && <strong className="block text-crimson">{e.eventStatus === 'cancelled' ? 'Cancelled' : 'Postponed'}</strong>}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
