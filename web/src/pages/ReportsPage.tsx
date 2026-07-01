import { PageHeader } from '@/components/layout/PageHeader';
import { ProjectScope } from '@/features/engagement/ProjectScope';
import { ReportsView } from '@/features/engagement/ReportsView';

export function ReportsPage() {
  return (
    <div>
      <PageHeader
        title="Reports"
        description="Insights, delivery analytics, and workload at a glance."
      />
      <ProjectScope>
        {(projectId) => <ReportsView key={projectId} projectId={projectId} />}
      </ProjectScope>
    </div>
  );
}
