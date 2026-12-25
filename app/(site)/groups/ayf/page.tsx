import type { Metadata } from 'next';
import GroupPage from '@/components/ui/GroupPage';

export const metadata: Metadata = { title: "Anglican Youth Fellowship (AYF)" };

export default function Page() {
  return <GroupPage slug="ayf" />;
}
