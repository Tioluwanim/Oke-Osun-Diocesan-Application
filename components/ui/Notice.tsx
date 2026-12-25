export default function Notice({ title, children }: { title?: string; children: React.ReactNode }) {
  return (
    <div role="note" className="rounded-r border-l-4 border-gold bg-[#fff8e3] px-5 py-4 text-[0.95rem] text-ink">
      {title && <p className="font-bold">{title}</p>}
      <div>{children}</div>
    </div>
  );
}
