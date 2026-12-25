'use client';

import { QRCodeSVG } from 'qrcode.react';
import type { Registration } from '@/types';

export default function QRCodeDisplay({ registration }: { registration: Registration }) {
  const rows = [
    ['Name', registration.name],
    ['Sample reference', registration.id],
    ['Parish', registration.parish],
    ['Hostel', registration.hostel],
    ['Room', registration.room],
  ].filter((r): r is [string, string] => !!r[1]);

  return (
    <div className="panel overflow-hidden text-center">
      <p className="bg-gold py-2 font-bold text-night">Sample pass, not valid for check-in</p>
      <div className="p-6 sm:p-8">
        <div className="inline-block rounded border border-line p-4"><QRCodeSVG value={registration.qrData ?? registration.id} size={200} /></div>
        <dl className="rows mt-6 text-left">
          {rows.map(([k, v]) => (
            <div key={k} className="flex justify-between gap-4 py-3"><dt className="text-muted">{k}</dt><dd className="font-bold break-all">{v}</dd></div>
          ))}
        </dl>
      </div>
    </div>
  );
}
