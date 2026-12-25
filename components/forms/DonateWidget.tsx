import Notice from '@/components/ui/Notice';
import { SITE } from '@/lib/site';

/** Online giving stays switched off until a backend can initialise Paystack transactions. */
export default function GivingPanel() {
  return (
    <aside className="panel self-start p-8">
      <h2 className="text-3xl">How to give today</h2>
      <p className="mt-4 text-muted">Online giving is not available yet. Please give in church, or contact the Diocesan Secretariat for confirmed account details.</p>
      <div className="mt-6 flex flex-col gap-3">
        <a href={SITE.phoneHref} className="btn btn-crimson">Call {SITE.phone}</a>
        <a href={`mailto:${SITE.email}?subject=Giving%20to%20the%20Diocese`} className="btn btn-line">Email the Secretariat</a>
      </div>
      <div className="mt-6">
        <Notice title="Protect your gift">Confirm any account number with the Secretariat before you transfer money.</Notice>
      </div>
    </aside>
  );
}
