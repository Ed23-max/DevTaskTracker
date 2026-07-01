import { KanbanBoard, ProjectPage } from '@/features/agile';

export function BoardPage() {
  return (
    <ProjectPage
      title="Board"
      description="Drag work items across the workflow. Changes save instantly."
    >
      {(projectId) => <KanbanBoard key={projectId} projectId={projectId} />}
    </ProjectPage>
  );
}
