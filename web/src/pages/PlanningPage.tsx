import { PlanningView, ProjectPage } from '@/features/agile';

export function PlanningPage() {
  return (
    <ProjectPage
      title="Planning"
      description="Track milestones, plan releases, and set measurable goals."
    >
      {(projectId) => <PlanningView key={projectId} projectId={projectId} />}
    </ProjectPage>
  );
}
