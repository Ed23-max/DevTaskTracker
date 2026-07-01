import { BacklogView, ProjectPage } from '@/features/agile';

export function BacklogPage() {
  return (
    <ProjectPage
      title="Backlog"
      description="Prioritise unscheduled work and pull it into sprints."
    >
      {(projectId) => <BacklogView key={projectId} projectId={projectId} />}
    </ProjectPage>
  );
}
