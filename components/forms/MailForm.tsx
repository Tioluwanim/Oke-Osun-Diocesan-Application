'use client';

import { useState, type FormEvent } from 'react';
import Notice from '@/components/ui/Notice';
import { SITE } from '@/lib/site';

export interface MailField {
  name: string;
  label: string;
  type?: 'text' | 'email' | 'tel' | 'textarea' | 'select';
  options?: readonly string[];
  required?: boolean;
  maxLength?: number;
}

/**
 * There is no form backend yet, so this opens the visitor's own email app with the
 * message filled in. Nothing is sent or stored by the website.
 */
export default function MailForm({ subject, fields, action }: { subject: string; fields: MailField[]; action: string }) {
  const [drafted, setDrafted] = useState(false);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const body = fields.map((f) => `${f.label}: ${data.get(f.name) ?? ''}`).join('\n');
    window.location.href = `mailto:${SITE.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setDrafted(true);
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      {fields.map((f) => {
        const id = `f-${f.name}`;
        const common = { id, name: f.name, required: f.required, className: 'input' };
        return (
          <div key={f.name} className="field">
            <label htmlFor={id}>{f.label}{!f.required && <span className="font-normal text-muted"> (optional)</span>}</label>
            {f.type === 'textarea' ? (
              <textarea {...common} rows={6} maxLength={f.maxLength ?? 1500} />
            ) : f.type === 'select' ? (
              <select {...common} defaultValue="">
                <option value="" disabled>Choose one</option>
                {f.options?.map((o) => <option key={o}>{o}</option>)}
              </select>
            ) : (
              <input {...common} type={f.type ?? 'text'} />
            )}
          </div>
        );
      })}
      <button type="submit" className="btn btn-crimson">{action}</button>
      <p className="text-sm text-muted">This opens your email app. Your message is sent only when you send that email.</p>
      <div aria-live="polite">
        {drafted && (
          <Notice title="Your email draft should now be open.">
            If nothing opened, write to <a className="link" href={`mailto:${SITE.email}`}>{SITE.email}</a> or call {SITE.phone}.
          </Notice>
        )}
      </div>
    </form>
  );
}
