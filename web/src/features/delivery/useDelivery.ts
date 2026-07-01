/**
 * Data hooks for the delivery views. All reads are server-scoped: the backend
 * filters projects and work items by membership/assignment, so these hooks never
 * rely on a client-supplied AssigneeId as the security boundary (it is only ever
 * passed as a convenience filter).
 */
import { useMemo } from 'react';
import { useQueries, useQuery } from '@tanstack/react-query';
import { useApi } from '@/lib/useApi';
import { rollupProject } from './deliveryMath';
import type {
  DeliveryProjectDto,
  DeliverySprintDto,
  DeliveryWorkItemDto,
  PagedResult,
  ProjectRollup,
} from './types';

interface ProjectProgressLite {
  projectId: string;
  percentDeveloped?: number | null;
  percentVerified?: number | null;
  developedCount?: number | null;
  verifiedCount?: number | null;
}

/** Every project the current user can see (server-scoped by membership). */
export function useDeliveryProjects() {
  const api = useApi();
  return useQuery({
    queryKey: ['delivery', 'projects'],
    queryFn: () =>
      api.get<PagedResult<DeliveryProjectDto>>('/app/project', {
        params: { MaxResultCount: 200, Sorting: 'title' },
      }),
    select: (data) => data.items,
  });
}

/** The active sprint for a project (SprintStatus.Active = 1), or null. */
export function useActiveSprint(projectId: string | null) {
  const api = useApi();
  return useQuery({
    queryKey: ['delivery', 'active-sprint', projectId],
    enabled: !!projectId,
    queryFn: () =>
      api.get<PagedResult<DeliverySprintDto>>('/app/sprint', {
        params: { ProjectId: projectId, Status: 1, MaxResultCount: 1 },
      }),
    select: (data) => data.items[0] ?? null,
  });
}

/** All sprints for a project (for the sprint selector). */
export function useProjectSprints(projectId: string | null) {
  const api = useApi();
  return useQuery({
    queryKey: ['delivery', 'sprints', projectId],
    enabled: !!projectId,
    queryFn: () =>
      api.get<PagedResult<DeliverySprintDto>>('/app/sprint', {
        params: { ProjectId: projectId, MaxResultCount: 100, Sorting: 'order' },
      }),
    select: (data) => data.items,
  });
}

/**
 * My work across all my projects. The list is server-scoped to the caller;
 * AssigneeId is passed only as a convenience filter, not as the access boundary.
 */
export function useMyWorkItems(userId: string | undefined) {
  const api = useApi();
  return useQuery({
    queryKey: ['delivery', 'my-work', userId],
    enabled: !!userId,
    queryFn: () =>
      api.get<PagedResult<DeliveryWorkItemDto>>('/app/work-item', {
        params: { AssigneeId: userId, MaxResultCount: 500, Sorting: 'dueDate' },
      }),
    select: (data) => data.items,
  });
}

/**
 * Every work item across all projects the user can see (for the team-lead
 * cross-project view). No AssigneeId — the backend scopes the result set.
 */
export function useAllWorkItems(enabled: boolean) {
  const api = useApi();
  return useQuery({
    queryKey: ['delivery', 'all-work'],
    enabled,
    queryFn: () =>
      api.get<PagedResult<DeliveryWorkItemDto>>('/app/work-item', {
        params: { MaxResultCount: 1000, Sorting: 'dueDate' },
      }),
    select: (data) => data.items,
  });
}

export interface RollupResult {
  rollups: ProjectRollup[];
  isLoading: boolean;
  isError: boolean;
  refetch: () => void;
}

/**
 * Build a full delivery roll-up for each project: fetches its work items and the
 * project-progress report endpoint, then derives the Developed/Verified split
 * and schedule variance. Consumes the roll-up endpoint's percentDeveloped /
 * percentVerified when present, and degrades gracefully to a client-side
 * derivation from work-item flags when they are absent.
 */
export function useProjectRollups(
  projects: DeliveryProjectDto[] | undefined,
): RollupResult {
  const api = useApi();
  const list = projects ?? [];

  const workItemQueries = useQueries({
    queries: list.map((p) => ({
      queryKey: ['delivery', 'work-items', p.id],
      queryFn: () =>
        api.get<PagedResult<DeliveryWorkItemDto>>('/app/work-item', {
          params: { ProjectId: p.id, MaxResultCount: 500 },
        }),
    })),
  });

  const progressQueries = useQueries({
    queries: list.map((p) => ({
      queryKey: ['delivery', 'progress', p.id],
      // The roll-up/report endpoint; treated as best-effort (may 403 or lack
      // the new split fields), so failures never block the derived view.
      queryFn: () =>
        api.get<ProjectProgressLite>(`/app/report/project-progress/${p.id}`),
      retry: false,
    })),
  });

  const rollups = useMemo(
    () =>
      list.map((project, i) => {
        const items = workItemQueries[i]?.data?.items ?? [];
        const progress = progressQueries[i]?.data;
        return rollupProject(project, items, progress ?? undefined);
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [list, workItemQueries.map((q) => q.dataUpdatedAt).join(','),
      progressQueries.map((q) => q.dataUpdatedAt).join(',')],
  );

  return {
    rollups,
    isLoading: workItemQueries.some((q) => q.isLoading),
    isError: workItemQueries.some((q) => q.isError),
    refetch: () => {
      workItemQueries.forEach((q) => q.refetch());
      progressQueries.forEach((q) => q.refetch());
    },
  };
}
