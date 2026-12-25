import type { Metadata } from 'next';
import GroupPage from '@/components/ui/GroupPage';

export const metadata: Metadata = { title: "Mothers' Union" };

export default function Page() {
  return <GroupPage slug="mothers-union" />;
}
