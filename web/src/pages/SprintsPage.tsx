import { ProjectPage, SprintsView } from '@/features/agile';

export function SprintsPage() {
  return (
    <ProjectPage
      title="Sprints"
      description="Plan, run, and review sprints with burndown and velocity."
    >
      {(projectId) => <SprintsView key={projectId} projectId={projectId} />}
    </ProjectPage>
  );
}
