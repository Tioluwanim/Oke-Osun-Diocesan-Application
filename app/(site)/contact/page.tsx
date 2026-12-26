import { pageMetadata } from '@/lib/seo';
import type { Metadata } from 'next';
import PageHeader from '@/components/ui/PageHeader';
import MailForm from '@/components/forms/MailForm';
import { SITE } from '@/lib/site';

export const metadata: Metadata = pageMetadata('/contact');

export default function ContactPage() {
  return (
    <>
      <PageHeader path="/contact" title="Contact us" intro="We would love to hear from you." crumbs={[{ label: 'Contact' }]} />
      <section className="section">
        <div className="wrap grid gap-14 lg:grid-cols-2">
          <div>
            <h2>Bishopscourt</h2>
            <address className="rows mt-6 not-italic">
              <p className="py-4">{SITE.address}</p>
              <p className="py-4"><a href={SITE.phoneHref} className="link">{SITE.phone}</a></p>
              <p className="py-4"><a href={`mailto:${SITE.email}`} className="link">{SITE.email}</a></p>
            </address>
            <iframe title="Map showing Bishopscourt, Gbongan" loading="lazy" className="mt-8 aspect-video w-full border border-line" src="https://www.google.com/maps?q=Bishopscourt,+Gbongan,+Osun+State,+Nigeria&output=embed" />
            <p className="mt-3 text-sm text-muted">The map is centred on Gbongan. For precise directions, call ahead.</p>
          </div>
          <div className="panel self-start p-6 sm:p-8">
            <h2 className="mb-6 text-3xl">Write to us</h2>
            <MailForm subject="Website enquiry" action="Draft email" fields={[
              { name: 'name', label: 'Full name', required: true },
              { name: 'message', label: 'Message', type: 'textarea', required: true },
            ]} />
          </div>
        </div>
      </section>
    </>
  );
}
