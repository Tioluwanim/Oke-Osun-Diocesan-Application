import type { Metadata } from 'next';
import GroupPage from '@/components/ui/GroupPage';

export const metadata: Metadata = { title: "Boys & Samuel Mission" };

export default function Page() {
  return <GroupPage slug="boys-samuel-mission" />;
}
