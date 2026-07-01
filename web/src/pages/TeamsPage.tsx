import { PageHeader } from '@/components/layout/PageHeader';
import { TeamsView } from '@/features/teams/TeamsView';

export function TeamsPage() {
  return (
    <div>
      <PageHeader
        title="Teams"
        description="Manage teams, departments, member profiles, and invitations."
      />
      <TeamsView />
    </div>
  );
}
