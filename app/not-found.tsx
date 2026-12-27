import Link from 'next/link';
import Image from 'next/image';

const PLACES = [
  ['/', 'Homepage'], ['/events', 'Events'], ['/archdeaconries', 'Archdeaconries'], ['/about/bishop', 'The Bishop'],
  ['/live', 'Watch live'], ['/prayer', 'Prayer'], ['/support', 'Give'], ['/contact', 'Contact us'],
] as const;

export default function NotFound() {
  return (
    <main className="on-dark grid min-h-dvh place-items-center bg-night p-6 text-center text-white">
      <div className="max-w-xl">
        <Image src="/images/crest.png" alt="" width={64} height={76} className="mx-auto h-20 w-auto" />
        <h1 className="mt-6">Page not found</h1>
        <p className="mt-4 text-lg text-white/80">The page may have moved or no longer exists. Try one of these.</p>
        <nav aria-label="Main pages">
          <ul className="mt-8 grid grid-cols-2 gap-x-6 border-t border-white/20 sm:grid-cols-4">
            {PLACES.map(([href, label]) => (
              <li key={href} className="border-b border-white/20"><Link href={href} className="block py-4 font-bold hover:text-gold">{label}</Link></li>
            ))}
          </ul>
        </nav>
      </div>
    </main>
  );
}
