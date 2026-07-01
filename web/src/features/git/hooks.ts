import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useApi } from '@/lib/useApi';
import type { PagedResult } from '@/features/hierarchy/types';
import type { CommitDto } from './types';

const MAX = 100;

/** Commits linked to a single work item (drawer Commits tab). */
export function useWorkItemCommits(workItemId: string | undefined, enabled = true) {
  const api = useApi();
  return useQuery({
    queryKey: ['commits', 'work-item', workItemId],
    queryFn: () =>
      api.get<PagedResult<CommitDto>>('/app/commit', {
        params: {
          WorkItemId: workItemId,
          MaxResultCount: MAX,
          Sorting: 'CommittedAt DESC',
        },
      }),
    enabled: enabled && !!workItemId,
  });
}

/** Commits scoped to a project (project view / dashboard). */
export function useProjectCommits(projectId: string | undefined, enabled = true) {
  const api = useApi();
  return useQuery({
    queryKey: ['commits', 'project', projectId],
    queryFn: () =>
      api.get<PagedResult<CommitDto>>('/app/commit', {
        params: {
          ProjectId: projectId,
          MaxResultCount: MAX,
          Sorting: 'CommittedAt DESC',
        },
      }),
    enabled: enabled && !!projectId,
  });
}

/** Per-developer activity feed (recent commits by author email). */
export function useDeveloperFeed(
  filters: { authorEmail?: string; projectId?: string } = {},
  enabled = true,
) {
  const api = useApi();
  return useQuery({
    queryKey: ['commits', 'developer-feed', filters],
    queryFn: () =>
      api.get<PagedResult<CommitDto>>('/app/commit/developer-feed', {
        params: {
          AuthorEmail: filters.authorEmail || undefined,
          ProjectId: filters.projectId || undefined,
          MaxResultCount: MAX,
          Sorting: 'CommittedAt DESC',
        },
      }),
    enabled,
  });
}

/** Records a deployment for a project (sets project.lastDeployedAt). */
export function useRecordDeploy() {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (projectId: string) =>
      api.post(`/app/project/${projectId}/record-deploy`),
    onSuccess: (_d, projectId) => {
      qc.invalidateQueries({ queryKey: ['projects'] });
      qc.invalidateQueries({ queryKey: ['project', projectId] });
    },
  });
}
