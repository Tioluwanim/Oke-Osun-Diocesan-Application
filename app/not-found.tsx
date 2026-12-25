import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="section text-center">
      <div className="wrap">
        <h1>Page not found</h1>
        <p className="lead mx-auto mt-4">The page may have moved or no longer exists.</p>
        <Link href="/" className="btn btn-crimson mt-8">Go to the homepage</Link>
      </div>
    </main>
  );
}
