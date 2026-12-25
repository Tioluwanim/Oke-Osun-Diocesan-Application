import { SITE } from '@/lib/site';

export default function TopBar() {
  return (
    <div className="on-dark hidden bg-crimson-deep text-sm text-white md:block">
      <div className="wrap flex h-10 items-center justify-between gap-6">
        <p>Sunday services: 8:00 AM and 10:00 AM. Bible study: Wednesday, 5:00 PM.</p>
        <p className="flex shrink-0 gap-6">
          <a href={SITE.phoneHref} className="hover:text-gold">{SITE.phone}</a>
          <a href={`mailto:${SITE.email}`} className="hover:text-gold max-lg:hidden">{SITE.email}</a>
        </p>
      </div>
    </div>
  );
}
