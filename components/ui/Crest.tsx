import Image from 'next/image';

export function CrestLoader({ label = 'Loading the page…' }: { label?: string }) {
  return (
    <div role="status" className="flex min-h-[60vh] flex-col items-center justify-center gap-4">
      <Image src="/images/crest.png" alt="" width={72} height={84} priority className="h-24 w-auto animate-pulse" />
      <p className="font-bold text-muted">{label}</p>
    </div>
  );
}
