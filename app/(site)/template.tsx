'use client';

import { useEffect, useState } from 'react';

let hasLoaded = false;

/** Animates arrivals between pages only, so the first paint is never delayed. */
export default function Template({ children }: { children: React.ReactNode }) {
  const [arriving] = useState(() => hasLoaded);
  useEffect(() => { hasLoaded = true; }, []);
  return <div className={arriving ? 'page-in' : undefined}>{children}</div>;
}
