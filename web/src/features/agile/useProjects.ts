import { useCallback, useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useApi } from '@/lib/useApi';
import type { PagedResult, ProjectDto } from './types';

const STORAGE_KEY = 'devtracker.agile.selectedProjectId';

/** Fetch all projects the user can see (used by the project selector). */
export function useProjects() {
  const api = useApi();
  return useQuery({
    queryKey: ['agile', 'projects'],
    queryFn: () =>
      api.get<PagedResult<ProjectDto>>('/app/project', {
        params: { MaxResultCount: 100, Sorting: 'title' },
      }),
    staleTime: 60_000,
  });
}

/**
 * Selected-project state persisted to localStorage and shared across the
 * Agile pages. Falls back to the first available project when nothing is
 * stored or the stored id no longer exists.
 */
export function useSelectedProject(projects: ProjectDto[] | undefined) {
  const [selectedId, setSelectedId] = useState<string | null>(() => {
    try {
      return localStorage.getItem(STORAGE_KEY);
    } catch {
      return null;
    }
  });

  useEffect(() => {
    if (!projects || projects.length === 0) return;
    const stillExists = selectedId && projects.some((p) => p.id === selectedId);
    if (!stillExists) {
      setSelectedId(projects[0].id);
    }
  }, [projects, selectedId]);

  const select = useCallback((id: string) => {
    setSelectedId(id);
    try {
      localStorage.setItem(STORAGE_KEY, id);
    } catch {
      /* ignore quota / private-mode errors */
    }
  }, []);

  const selectedProject =
    projects?.find((p) => p.id === selectedId) ?? null;

  return { selectedId: selectedProject?.id ?? null, selectedProject, select };
}
