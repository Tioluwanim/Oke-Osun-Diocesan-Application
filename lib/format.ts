const fmt = (iso: string, o: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', ...o }).format(new Date(iso));

export const longDate = (iso: string) => fmt(iso, { day: 'numeric', month: 'long', year: 'numeric' });
export const dayOfMonth = (iso: string) => fmt(iso, { day: 'numeric' });
export const shortMonth = (iso: string) => fmt(iso, { month: 'short' });
export const monthYear = (iso: string) => fmt(iso, { month: 'long', year: 'numeric' });
/** Today's date in Nigeria as YYYY-MM-DD, comparable with fixture dates. */
export const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Lagos' }).format(new Date());
