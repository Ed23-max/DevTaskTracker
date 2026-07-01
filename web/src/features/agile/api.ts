import { useQuery } from '@tanstack/react-query';
import { useApi } from '@/lib/useApi';
import type {
  BoardDto,
  BurndownPointDto,
  GoalDto,
  MilestoneDto,
  PagedResult,
  ReleaseDto,
  RoadmapDto,
  SprintDto,
  VelocityPointDto,
  WorkItemDto,
  WorkItemStatus,
} from './types';

/** Centralised query keys so mutations can invalidate precisely. */
export const agileKeys = {
  projects: ['agile', 'projects'] as const,
  workItems: (projectId: string, extra?: Record<string, unknown>) =>
    ['agile', 'work-items', projectId, extra ?? {}] as const,
  sprints: (projectId: string) => ['agile', 'sprints', projectId] as const,
  burndown: (sprintId: string) => ['agile', 'burndown', sprintId] as const,
  velocity: (projectId: string) => ['agile', 'velocity', projectId] as const,
  roadmaps: (projectId: string) => ['agile', 'roadmaps', projectId] as const,
  boards: (projectId: string) => ['agile', 'boards', projectId] as const,
  milestones: (projectId: string) => ['agile', 'milestones', projectId] as const,
  releases: (projectId: string) => ['agile', 'releases', projectId] as const,
  goals: (projectId: string) => ['agile', 'goals', projectId] as const,
};

export interface WorkItemQueryParams {
  status?: WorkItemStatus;
  sprintId?: string;
  maxResultCount?: number;
  sorting?: string;
  /** When false, the query is disabled (e.g. the caller lacks permission). */
  enabled?: boolean;
}

export function useWorkItems(
  projectId: string | null,
  params: WorkItemQueryParams = {},
) {
  const api = useApi();
  const { status, sprintId, maxResultCount = 500, sorting, enabled = true } =
    params;
  return useQuery({
    queryKey: agileKeys.workItems(projectId ?? '', {
      status,
      sprintId,
      maxResultCount,
      sorting,
    }),
    enabled: enabled && !!projectId,
    queryFn: () =>
      api.get<PagedResult<WorkItemDto>>('/app/work-item', {
        params: {
          ProjectId: projectId,
          Status: status,
          SprintId: sprintId,
          MaxResultCount: maxResultCount,
          Sorting: sorting,
        },
      }),
  });
}

export function useSprints(
  projectId: string | null,
  options: { enabled?: boolean } = {},
) {
  const api = useApi();
  const { enabled = true } = options;
  return useQuery({
    queryKey: agileKeys.sprints(projectId ?? ''),
    enabled: enabled && !!projectId,
    queryFn: () =>
      api.get<PagedResult<SprintDto>>('/app/sprint', {
        params: { ProjectId: projectId, MaxResultCount: 100, Sorting: 'order' },
      }),
  });
}

export function useBurndown(sprintId: string | null) {
  const api = useApi();
  return useQuery({
    queryKey: agileKeys.burndown(sprintId ?? ''),
    enabled: !!sprintId,
    queryFn: () =>
      api.get<BurndownPointDto[]>(`/app/chart/burndown/${sprintId}`),
  });
}

export function useVelocity(projectId: string | null) {
  const api = useApi();
  return useQuery({
    queryKey: agileKeys.velocity(projectId ?? ''),
    enabled: !!projectId,
    queryFn: () =>
      api.get<VelocityPointDto[]>(`/app/chart/velocity/${projectId}`),
  });
}

export function useRoadmaps(
  projectId: string | null,
  options: { enabled?: boolean } = {},
) {
  const api = useApi();
  const { enabled = true } = options;
  return useQuery({
    queryKey: agileKeys.roadmaps(projectId ?? ''),
    enabled: enabled && !!projectId,
    queryFn: () =>
      api.get<PagedResult<RoadmapDto>>('/app/roadmap', {
        params: { ProjectId: projectId, MaxResultCount: 100 },
      }),
  });
}

export function useBoards(
  projectId: string | null,
  options: { enabled?: boolean } = {},
) {
  const api = useApi();
  const { enabled = true } = options;
  return useQuery({
    queryKey: agileKeys.boards(projectId ?? ''),
    enabled: enabled && !!projectId,
    queryFn: () =>
      api.get<PagedResult<BoardDto>>('/app/board', {
        params: { ProjectId: projectId, MaxResultCount: 100 },
      }),
  });
}

export function useMilestones(projectId: string | null) {
  const api = useApi();
  return useQuery({
    queryKey: agileKeys.milestones(projectId ?? ''),
    enabled: !!projectId,
    queryFn: () =>
      api.get<PagedResult<MilestoneDto>>('/app/milestone', {
        params: { ProjectId: projectId, MaxResultCount: 200, Sorting: 'dueDate' },
      }),
  });
}

export function useReleases(projectId: string | null) {
  const api = useApi();
  return useQuery({
    queryKey: agileKeys.releases(projectId ?? ''),
    enabled: !!projectId,
    queryFn: () =>
      api.get<PagedResult<ReleaseDto>>('/app/release', {
        params: {
          ProjectId: projectId,
          MaxResultCount: 200,
          Sorting: 'releaseDate',
        },
      }),
  });
}

export function useGoals(projectId: string | null) {
  const api = useApi();
  return useQuery({
    queryKey: agileKeys.goals(projectId ?? ''),
    enabled: !!projectId,
    queryFn: () =>
      api.get<PagedResult<GoalDto>>('/app/goal', {
        params: { ProjectId: projectId, MaxResultCount: 200 },
      }),
  });
}
