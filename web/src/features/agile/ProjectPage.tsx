import type { ReactNode } from 'react';
import { FolderKanban } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { EmptyState } from '@/components/ui';
import { ProjectSelector } from './ProjectSelector';
import { ErrorPanel, LoadingPanel, useProjectScope } from './shared';
import { Toaster } from './toast';

interface ProjectPageProps {
  title: string;
  description?: string;
  /** Rendered once a project is selected. */
  children: (projectId: string) => ReactNode;
}

/**
 * Shared scaffold for every Agile page: header + persisted project selector,
 * project loading/error/empty handling, and the toast portal.
 */
export function ProjectPage({ title, description, children }: ProjectPageProps) {
  const scope = useProjectScope();

  return (
    <div>
      <PageHeader
        title={title}
        description={description}
        actions={
          <ProjectSelector
            projects={scope.projects}
            selectedId={scope.selectedId}
            onSelect={scope.select}
            isLoading={scope.isLoading}
          />
        }
      />

      {scope.isLoading ? (
        <LoadingPanel label="Loading projects…" />
      ) : scope.isError ? (
        <ErrorPanel error={scope.error} />
      ) : !scope.projects || scope.projects.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title="No projects available"
          description="Create a project first, then plan and track its work here."
        />
      ) : scope.selectedId ? (
        children(scope.selectedId)
      ) : (
        <EmptyState
          icon={FolderKanban}
          title="Select a project"
          description="Choose a project from the selector to get started."
        />
      )}

      <Toaster />
    </div>
  );
}
