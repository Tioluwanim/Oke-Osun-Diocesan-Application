import { pageMetadata } from '@/lib/seo';
import type { Metadata } from 'next';
import GroupPage from '@/components/ui/GroupPage';

export const metadata: Metadata = pageMetadata('/groups/ayf');

export default function Page() {
  return <GroupPage slug="ayf" />;
}
