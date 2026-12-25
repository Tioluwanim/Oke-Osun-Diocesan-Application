export default function EmptyState({ title, message, children }: { title: string; message?: string; children?: React.ReactNode }) {
  return (
    <div className="rounded border border-dashed border-[#b9c7c6] bg-paper px-6 py-14 text-center">
      <p className="font-display text-2xl">{title}</p>
      {message && <p className="mx-auto mt-2 max-w-md text-muted">{message}</p>}
      {children && <div className="mt-6">{children}</div>}
    </div>
  );
}
