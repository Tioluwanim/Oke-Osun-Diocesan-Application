import { pageMetadata } from '@/lib/seo';
import type { Metadata } from 'next';
import GroupPage from '@/components/ui/GroupPage';

export const metadata: Metadata = pageMetadata('/groups/womens-organization/boys-samuel-mission');

export default function Page() {
  return <GroupPage slug="boys-samuel-mission" />;
}
