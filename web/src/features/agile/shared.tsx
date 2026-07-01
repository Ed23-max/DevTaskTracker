import { AlertTriangle } from 'lucide-react';
import type { ReactNode } from 'react';
import { Button, Spinner } from '@/components/ui';
import { useProjects, useSelectedProject } from './useProjects';

/** Pull a human-readable message out of an ABP RemoteServiceError / axios error. */
export function extractApiError(error: unknown, fallback = 'Something went wrong'): string {
  const e = error as
    | {
        response?: { data?: { error?: { message?: string } } };
        message?: string;
      }
    | undefined;
  return e?.response?.data?.error?.message ?? e?.message ?? fallback;
}

/** Shared project scope: fetch projects + resolve the persisted selection. */
export function useProjectScope() {
  const projectsQuery = useProjects();
  const projects = projectsQuery.data?.items;
  const { selectedId, selectedProject, select } = useSelectedProject(projects);
  return {
    projects,
    selectedId,
    selectedProject,
    select,
    isLoading: projectsQuery.isLoading,
    error: projectsQuery.error,
    isError: projectsQuery.isError,
  };
}

interface LoadingPanelProps {
  label?: string;
}

export function LoadingPanel({ label = 'Loading…' }: LoadingPanelProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-20 text-muted-foreground">
      <Spinner className="h-6 w-6" />
      <p className="text-sm">{label}</p>
    </div>
  );
}

interface ErrorPanelProps {
  error: unknown;
  onRetry?: () => void;
}

export function ErrorPanel({ error, onRetry }: ErrorPanelProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-danger/40 bg-danger/5 py-16 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-danger/10 text-danger">
        <AlertTriangle className="h-6 w-6" />
      </div>
      <div>
        <h3 className="text-base font-semibold text-foreground">
          Unable to load data
        </h3>
        <p className="mt-1 max-w-sm text-sm text-muted-foreground">
          {extractApiError(error)}
        </p>
      </div>
      {onRetry && (
        <Button variant="outline" size="sm" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}

/** Render helper: switch between loading / error / children states. */
export function QueryBoundary({
  isLoading,
  isError,
  error,
  onRetry,
  loadingLabel,
  children,
}: {
  isLoading: boolean;
  isError: boolean;
  error: unknown;
  onRetry?: () => void;
  loadingLabel?: string;
  children: ReactNode;
}) {
  if (isLoading) return <LoadingPanel label={loadingLabel} />;
  if (isError) return <ErrorPanel error={error} onRetry={onRetry} />;
  return <>{children}</>;
}
