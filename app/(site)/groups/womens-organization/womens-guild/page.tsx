import { pageMetadata } from '@/lib/seo';
import type { Metadata } from 'next';
import GroupPage from '@/components/ui/GroupPage';

export const metadata: Metadata = pageMetadata('/groups/womens-organization/womens-guild');

export default function Page() {
  return <GroupPage slug="womens-guild" />;
}
