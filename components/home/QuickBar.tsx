'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

// Weekly services (Sunday = 0), matching SITE.serviceTimes.
const SERVICES = [
  { day: 0, hour: 8, name: 'Holy Communion', label: 'Sunday, 8:00 AM' },
  { day: 0, hour: 10, name: 'Second service', label: 'Sunday, 10:00 AM' },
  { day: 3, hour: 17, name: 'Bible study', label: 'Wednesday, 5:00 PM' },
];

function nextService() {
  // Read the clock in Nigeria, wherever the visitor is.
  const now = new Date(new Date().toLocaleString('en-US', { timeZone: 'Africa/Lagos' }));
  const hours = now.getDay() * 24 + now.getHours() + now.getMinutes() / 60;
  return [...SERVICES].sort((a, b) => ((a.day * 24 + a.hour - hours + 168) % 168) - ((b.day * 24 + b.hour - hours + 168) % 168))[0];
}

const ACTIONS: [string, string][] = [
  ['Find your archdeaconry', '/archdeaconries'],
  ['Ask for prayer', '/prayer'],
  ['Hear a sermon', '/sermons'],
  ['Give', '/support'],
];

export default function QuickBar() {
  const [service, setService] = useState<(typeof SERVICES)[number] | null>(null);
  useEffect(() => setService(nextService() ?? null), []);

  return (
    <nav aria-label="Quick actions" className="border-b border-line">
      <div className="wrap grid lg:grid-cols-[1.4fr_3fr]">
        <p className="flex min-h-24 flex-col justify-center py-4">
          <span className="text-sm text-muted">Next weekly service</span>
          <span className="font-display text-2xl text-crimson">{service ? `${service.label}, ${service.name}` : 'Sundays and Wednesdays'}</span>
        </p>
        <ul className="grid grid-cols-2 border-line md:grid-cols-4 lg:border-l">
          {ACTIONS.map(([label, href]) => (
            <li key={href}>
              <Link href={href} className="flex h-full min-h-20 items-center justify-center border-b-4 border-transparent px-3 text-center font-bold transition-colors hover:border-crimson hover:bg-paper">{label}</Link>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
