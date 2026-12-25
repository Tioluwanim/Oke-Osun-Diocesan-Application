import type { Metadata } from 'next';
import GroupPage from '@/components/ui/GroupPage';

export const metadata: Metadata = { title: "Women's Guild" };

export default function Page() {
  return <GroupPage slug="womens-guild" />;
}
