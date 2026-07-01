import { ProjectPage, RoadmapView } from '@/features/agile';

export function RoadmapPage() {
  return (
    <ProjectPage
      title="Roadmap"
      description="Visualise initiatives across time in lanes."
    >
      {(projectId) => <RoadmapView key={projectId} projectId={projectId} />}
    </ProjectPage>
  );
}
