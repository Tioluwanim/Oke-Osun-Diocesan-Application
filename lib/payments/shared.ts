/** Types and rules shared by the giving form and the server. */
export const CATEGORIES = [
  { id: 'tithe', label: 'Tithe', note: "Your tithe for God's work" },
  { id: 'sunday-offering', label: 'Sunday offering', note: 'Your weekly offering' },
  { id: 'thanksgiving', label: 'Thanksgiving offering', note: "Gratitude for God's faithfulness" },
  { id: 'general', label: 'General donation', note: 'Wherever the need is' },
  { id: 'mission', label: 'Mission support', note: 'Evangelism and church planting' },
  { id: 'building', label: 'Building projects', note: 'Churches and diocesan development' },
  { id: 'education', label: 'Education fund', note: 'Schools and scholarships' },
  { id: 'welfare', label: 'Welfare ministry', note: 'Widows, orphans and families in need' },
] as const;

export type CategoryId = (typeof CATEGORIES)[number]['id'];
export const PRESETS = [1000, 2000, 5000, 10000, 20000, 50000];
export const MIN_NAIRA = 100;
export const MAX_NAIRA = 5_000_000;

export interface GiftInput {
  category: CategoryId;
  amount: number; // naira
  email: string;
  anonymous: boolean;
  name?: string;
  phone?: string;
  note?: string;
}

export interface InitializeResponse { authorizationUrl: string; reference: string }

export type GiftStatus = 'success' | 'pending' | 'failed';

export interface GiftResult {
  reference: string;
  status: GiftStatus;
  amount: number; // naira
  category: string;
  donor: string;
  email: string; // masked
  paidAt?: string;
  channel?: string;
  testMode: boolean;
}

export const naira = (n: number) =>
  new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', minimumFractionDigits: Number.isInteger(n) ? 0 : 2 }).format(n);

export const categoryLabel = (id: string) => CATEGORIES.find((c) => c.id === id)?.label ?? 'Gift';

/** Returns field errors; an empty object means the gift is valid. */
export function validateGift(g: GiftInput): Record<string, string> {
  const e: Record<string, string> = {};
  if (!CATEGORIES.some((c) => c.id === g.category)) e.category = 'Choose what you are giving towards.';
  if (!Number.isInteger(g.amount) || g.amount < MIN_NAIRA || g.amount > MAX_NAIRA)
    e.amount = `Enter a whole amount from ${naira(MIN_NAIRA)} to ${naira(MAX_NAIRA)}.`;
  if (g.email.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(g.email)) e.email = 'Enter an email address like name@example.com.';
  if (!g.anonymous && !g.name?.trim()) e.name = 'Enter your name, or choose to give anonymously.';
  if ((g.name?.length ?? 0) > 100) e.name = 'Use 100 characters or fewer.';
  if ((g.phone?.length ?? 0) > 20) e.phone = 'Use 20 characters or fewer.';
  if ((g.note?.length ?? 0) > 200) e.note = 'Use 200 characters or fewer.';
  return e;
}
