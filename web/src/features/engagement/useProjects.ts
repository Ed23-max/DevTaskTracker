import { useCallback, useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useApi } from '@/lib/useApi';
import type { PagedResult, ProjectDto } from './types';

const SELECTED_PROJECT_KEY = 'devtracker.selectedProjectId';

/** Fetch the full list of projects available to the current user. */
export function useProjects() {
  const api = useApi();
  return useQuery({
    queryKey: ['projects', 'list'],
    queryFn: () =>
      api.get<PagedResult<ProjectDto>>('/app/project', {
        params: { MaxResultCount: 100, Sorting: 'title' },
      }),
    select: (data) => data.items,
  });
}

/**
 * Remembered project selection, persisted to localStorage so the choice
 * survives reloads and is shared across engagement pages.
 */
export function useSelectedProject(projects: ProjectDto[] | undefined) {
  const [selectedId, setSelectedId] = useState<string | null>(() =>
    localStorage.getItem(SELECTED_PROJECT_KEY),
  );

  // Reconcile the stored id against the loaded project list: fall back to the
  // first project when the stored id is missing or no longer valid.
  useEffect(() => {
    if (!projects || projects.length === 0) return;
    const stillValid = selectedId && projects.some((p) => p.id === selectedId);
    if (!stillValid) {
      setSelectedId(projects[0].id);
    }
  }, [projects, selectedId]);

  const select = useCallback((id: string) => {
    setSelectedId(id);
    localStorage.setItem(SELECTED_PROJECT_KEY, id);
  }, []);

  return { selectedId, select };
}
