import type { Metadata } from 'next';
import GroupPage from '@/components/ui/GroupPage';

export const metadata: Metadata = { title: "Clergy Wives" };

export default function Page() {
  return <GroupPage slug="clergy-wives" />;
}
