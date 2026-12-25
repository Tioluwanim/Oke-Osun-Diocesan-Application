import type { Metadata } from 'next';
import PageHeader from '@/components/ui/PageHeader';
import Notice from '@/components/ui/Notice';
import GiveForm from '@/components/giving/GiveForm';
import { givingEnabled, testMode } from '@/lib/payments/server';
import { CATEGORIES, type CategoryId } from '@/lib/payments/shared';
import { SITE } from '@/lib/site';

export const metadata: Metadata = { title: 'Give', description: 'Give to the Diocese of Oke-Osun: tithes, offerings, mission, building, education and welfare.' };
export const dynamic = 'force-dynamic';

export default function SupportPage({ searchParams }: { searchParams: { category?: string; cancelled?: string } }) {
  const enabled = givingEnabled();
  const category = CATEGORIES.find((c) => c.id === searchParams.category)?.id ?? ('general' satisfies CategoryId);

  return (
    <>
      <PageHeader title="Partner in God's mission" intro="Your gift strengthens our churches, supports clergy, raises future leaders and cares for families in need." crumbs={[{ label: 'Give' }]} />
      <section className="section !pt-10">
        <div className="wrap space-y-8">
          {searchParams.cancelled && <Notice title="Payment cancelled">You left checkout before paying. You can start again whenever you are ready.</Notice>}
          {!enabled && <Notice title="Online payment is not switched on yet">You can look through the form, but no payment can be made here. To give now, call <a className="link" href={SITE.phoneHref}>{SITE.phone}</a>, and confirm any account number with the Secretariat before a transfer.</Notice>}
          <blockquote className="max-w-2xl font-display text-2xl text-teal">“God loveth a cheerful giver.” <cite className="block font-sans text-base not-italic text-muted sm:inline">2 Corinthians 9:7</cite></blockquote>
          <GiveForm enabled={enabled} testMode={testMode()} initialCategory={category} />
        </div>
      </section>
    </>
  );
}
