'use client';

import { useState } from 'react';

export default function ShareButton({ title, className = 'btn btn-line btn-sm' }: { title: string; className?: string }) {
  const [label, setLabel] = useState('Share');
  async function share() {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title, url });
      else {
        await navigator.clipboard.writeText(url);
        setLabel('Link copied');
        setTimeout(() => setLabel('Share'), 2500);
      }
    } catch (e) {
      if ((e as Error).name !== 'AbortError') setLabel('Copy the address bar link');
    }
  }
  return <button type="button" onClick={share} className={className} aria-live="polite">{label}</button>;
}
