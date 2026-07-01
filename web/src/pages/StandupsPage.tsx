import { PageHeader } from '@/components/layout/PageHeader';
import { ProjectScope } from '@/features/engagement/ProjectScope';
import { StandupsView } from '@/features/engagement/StandupsView';

export function StandupsPage() {
  return (
    <div>
      <PageHeader
        title="Standups"
        description="Async daily updates and blockers for your team."
      />
      <ProjectScope>
        {(projectId) => <StandupsView key={projectId} projectId={projectId} />}
      </ProjectScope>
    </div>
  );
}
