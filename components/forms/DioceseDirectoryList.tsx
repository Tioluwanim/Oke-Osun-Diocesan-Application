import type { Diocese } from '@/types';

export default function DioceseDirectoryList({ dioceses }: { dioceses: Diocese[] }) {
  return (
    <ul className="rows">
      {dioceses.map((d) => (
        <li key={d.name} className="flex flex-wrap items-baseline justify-between gap-3 py-6">
          <div><h2 className="text-2xl">{d.name}</h2><p className="text-muted">{d.province}</p></div>
          {d.website ? <a href={d.website} target="_blank" rel="noopener noreferrer" className="link">Visit website</a> : <span className="text-muted">Website not yet listed</span>}
        </li>
      ))}
    </ul>
  );
}
