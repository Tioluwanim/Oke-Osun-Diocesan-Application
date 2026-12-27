/** The Anglican church year, worked out from the calendar. Dates are YYYY-MM-DD. */
import { today } from '@/lib/format';

const DAY = 86_400_000;
const utc = (y: number, m: number, d: number) => Date.UTC(y, m - 1, d);
export const iso = (t: number) => new Date(t).toISOString().slice(0, 10);

/** Western Easter Sunday (Gregorian computus). */
export function easter(y: number) {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100;
  const h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30;
  const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const n = h + l - 7 * m + 114;
  return utc(y, Math.floor(n / 31), (n % 31) + 1);
}

/** Fourth Sunday before Christmas. */
export function advent(y: number) {
  const christmas = utc(y, 12, 25);
  return christmas - ((new Date(christmas).getUTCDay() || 7) + 21) * DAY;
}

export interface Season { key: string; name: string; colour: string; reading: string; start: number; end: number }

/** The seasons of the church year that begins on Advent Sunday of `y`. */
export function seasons(y: number): Season[] {
  const e = easter(y + 1);
  const marks: [string, string, string, string, number][] = [
    ['advent', 'Advent', '#6b3fa0', 'Isaiah 40:3', advent(y)],
    ['christmas', 'Christmas', '#f0bd27', 'John 1:14', utc(y, 12, 25)],
    ['epiphany', 'Epiphany', '#2f8f83', 'Matthew 2:1-12', utc(y + 1, 1, 6)],
    ['lent', 'Lent', '#7d4a8c', 'Joel 2:12-13', e - 46 * DAY],
    ['holy-week', 'Holy Week', '#8a1020', 'Philippians 2:5-11', e - 7 * DAY],
    ['easter', 'Easter', '#f7d774', 'Luke 24:1-12', e],
    ['pentecost', 'Pentecost', '#d9261c', 'Acts 2:1-4', e + 49 * DAY],
    ['trinity', 'Trinity', '#2e7d32', 'Matthew 28:19', e + 56 * DAY],
  ];
  return marks.map(([key, name, colour, reading, start], i) => ({ key, name, colour, reading, start, end: marks[i + 1]?.[4] ?? advent(y + 1) }));
}

export function churchYear(date = today()) {
  const t = Date.parse(date);
  const y = Number(date.slice(0, 4));
  const year = seasons(t >= advent(y) ? y : y - 1);
  const current = year.find((s) => t >= s.start && t < s.end) ?? year[0]!;
  return { year, current, now: t };
}

export function nextFeasts(count = 5, date = today()) {
  const t = Date.parse(date);
  const y = Number(date.slice(0, 4));
  return [y, y + 1]
    .flatMap((n) => {
      const e = easter(n);
      return [
        ['Epiphany', utc(n, 1, 6)], ['Ash Wednesday', e - 46 * DAY], ['Palm Sunday', e - 7 * DAY], ['Good Friday', e - 2 * DAY],
        ['Easter Day', e], ['Ascension Day', e + 39 * DAY], ['Pentecost', e + 49 * DAY], ['Trinity Sunday', e + 56 * DAY],
        ['Advent Sunday', advent(n)], ['Christmas Day', utc(n, 12, 25)],
      ] as [string, number][];
    })
    .filter(([, d]) => d >= t)
    .slice(0, count)
    .map(([name, d]) => ({ name, date: iso(d), days: Math.round((d - t) / DAY) }));
}
