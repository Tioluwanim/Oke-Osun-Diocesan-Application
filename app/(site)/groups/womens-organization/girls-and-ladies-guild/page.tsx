import type { Metadata } from 'next';
import GroupPage from '@/components/ui/GroupPage';

export const metadata: Metadata = { title: "Girls & Ladies Guild" };

export default function Page() {
  return <GroupPage slug="girls-and-ladies-guild" />;
}
