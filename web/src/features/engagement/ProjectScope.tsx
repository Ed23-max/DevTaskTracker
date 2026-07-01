import { FolderKanban } from 'lucide-react';
import { Button, Card, CardContent, EmptyState, Spinner } from '@/components/ui';
import { ProjectSelector } from './ProjectSelector';
import { useProjects, useSelectedProject } from './useProjects';

interface ProjectScopeProps {
  /** Render the scoped content for the resolved project id. */
  children: (projectId: string) => React.ReactNode;
  /** Extra controls rendered next to the selector. */
  toolbar?: React.ReactNode;
}

/**
 * Loads the project list, renders the persisted project selector, and hands the
 * resolved project id to `children`. Handles loading / error / empty states so
 * consuming pages only deal with the happy path.
 */
export function ProjectScope({ children, toolbar }: ProjectScopeProps) {
  const projectsQuery = useProjects();
  const { selectedId, select } = useSelectedProject(projectsQuery.data);

  if (projectsQuery.isLoading) {
    return (
      <div className="flex items-center justify-center py-16 text-muted-foreground">
        <Spinner className="h-6 w-6" />
      </div>
    );
  }

  if (projectsQuery.isError) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
          <p className="text-sm text-danger">Could not load your projects.</p>
          <Button variant="outline" size="sm" onClick={() => projectsQuery.refetch()}>
            Retry
          </Button>
        </CardContent>
      </Card>
    );
  }

  const projects = projectsQuery.data ?? [];

  if (projects.length === 0) {
    return (
      <Card>
        <CardContent className="p-0">
          <EmptyState
            icon={FolderKanban}
            title="No projects yet"
            description="Create a project first to start tracking engagement here."
            className="border-0"
          />
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <ProjectSelector projects={projects} value={selectedId} onChange={select} />
        {toolbar}
      </div>
      {selectedId && children(selectedId)}
    </div>
  );
}
