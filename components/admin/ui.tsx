import type { Status } from '@/lib/cms/types';

export function AdminTitle({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <header className="mb-8">
      <h1 className="[font-size:clamp(2rem,3.5vw,3rem)]">{title}</h1>
      {children && <p className="mt-2 max-w-2xl text-muted">{children}</p>}
    </header>
  );
}

const STYLE: Record<Status, [string, string]> = {
  pending: ['Waiting for approval', 'bg-[#fff0c2] text-[#6b4a00]'],
  approved: ['Approved', 'bg-turquoise/40 text-teal'],
  rejected: ['Rejected', 'bg-[#fde3e5] text-crimson-deep'],
};

export function StatusTag({ status }: { status: Status }) {
  const [label, cls] = STYLE[status];
  return <span className={`inline-block rounded px-2 py-0.5 text-xs font-bold ${cls}`}>{label}</span>;
}
