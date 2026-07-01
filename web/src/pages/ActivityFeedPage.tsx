import { PageHeader } from '@/components/layout/PageHeader';
import { DeveloperActivityFeed } from '@/features/git';

export function ActivityFeedPage() {
  return (
    <div>
      <PageHeader
        title="Activity Feed"
        description="Recent git commits and pushes per developer — captured via webhook, linked to work items."
      />
      <DeveloperActivityFeed />
    </div>
  );
}
