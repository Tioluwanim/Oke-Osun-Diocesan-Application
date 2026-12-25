'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { submitRegistration } from '@/lib/api';
import Notice from '@/components/ui/Notice';
import type { Program } from '@/types';

const FIELDS = [
  ['name', 'Full name', 'text', 'name', 'Enter your full name.'],
  ['phone', 'Phone number', 'tel', 'tel', 'Enter your phone number.'],
  ['email', 'Email address', 'email', 'email', 'Enter an email address like name@example.com.'],
  ['parish', 'Parish', 'text', 'off', 'Enter your parish.'],
  ['groupAffiliation', 'Group affiliation (optional)', 'text', 'off', ''],
] as const;

export default function RegistrationForm({ program }: { program: Program }) {
  const router = useRouter();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const value = (k: string) => String(data.get(k) ?? '').trim();
    const next: Record<string, string> = {};
    for (const [key, , type, , message] of FIELDS) {
      if (message && (!value(key) || (type === 'email' && !value(key).includes('@')))) next[key] = message;
    }
    setErrors(next);
    if (Object.keys(next).length) return;
    setBusy(true);
    setFailed(false);
    try {
      const registration = await submitRegistration({
        programId: program.id,
        name: value('name'),
        phone: value('phone'),
        email: value('email'),
        parish: value('parish'),
        groupAffiliation: value('groupAffiliation') || undefined,
      });
      sessionStorage.setItem('lastRegistration', JSON.stringify(registration));
      router.push(`/programs/${program.id}/register/success`);
    } catch {
      setBusy(false);
      setFailed(true);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="panel flex flex-col gap-5 p-6 sm:p-8">
      <Notice title="Demonstration form">Registrations are not yet saved or sent to the Diocese. Contact the organisers to secure a place.</Notice>
      {FIELDS.map(([key, label, type, autoComplete]) => (
        <div key={key} className="field">
          <label htmlFor={key}>{label}</label>
          <input id={key} name={key} type={type} autoComplete={autoComplete} className="input" aria-invalid={!!errors[key]} aria-describedby={errors[key] ? `${key}-error` : undefined} />
          {errors[key] && <p id={`${key}-error`} className="text-sm font-bold text-crimson">{errors[key]}</p>}
        </div>
      ))}
      {failed && <p role="alert" className="font-bold text-crimson">The form could not be processed. Please try again.</p>}
      <button type="submit" disabled={busy} className="btn btn-crimson">{busy ? 'Preparing preview…' : 'Preview my registration'}</button>
    </form>
  );
}
