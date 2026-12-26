import { pageMetadata } from '@/lib/seo';
import type { Metadata } from 'next';
import PageHeader from '@/components/ui/PageHeader';
import MailForm from '@/components/forms/MailForm';

export const metadata: Metadata = pageMetadata('/prayer');

const CATEGORIES = ['Personal prayer', 'Family', 'Health', 'Thanksgiving', 'Guidance', 'Church', 'Other'] as const;

export default function PrayerPage() {
  return (
    <>
      <PageHeader path="/prayer" title="We are here to pray with you" intro="Whatever you are going through, you do not have to face it alone." crumbs={[{ label: 'Prayer' }]} />
      <section className="section">
        <div className="wrap grid gap-14 lg:grid-cols-2">
          <div>
            <blockquote className="font-display text-4xl leading-tight text-teal">“The prayer of a righteous person is powerful and effective.”<footer className="mt-3 font-sans text-base text-muted">James 5:16</footer></blockquote>
            <p className="lead mt-8">Prayer is an important part of the life and ministry of Oke-Osun Diocese. We welcome your prayer requests and encourage you to continue trusting God.</p>
          </div>
          <div className="panel p-6 sm:p-8">
            <h2 className="mb-6 text-3xl">Send a prayer request</h2>
            <MailForm subject="Prayer request" action="Draft prayer email" fields={[
              { name: 'name', label: 'Full name', required: true },
              { name: 'phone', label: 'Phone number', type: 'tel' },
              { name: 'category', label: 'Category', type: 'select', options: CATEGORIES, required: true },
              { name: 'request', label: 'Your prayer request', type: 'textarea', maxLength: 1000, required: true },
            ]} />
          </div>
        </div>
      </section>
    </>
  );
}
