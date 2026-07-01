import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Users, X } from 'lucide-react';
import {
  Avatar,
  Badge,
  Button,
  Card,
  CardContent,
  EmptyState,
  Input,
  Spinner,
} from '@/components/ui';
import { useApi } from '@/lib/useApi';
import { apiErrorMessage } from '@/lib/utils';
import { useAuth } from '@/features/auth/auth-context';
import { UserPicker, toastError, toastSuccess } from '@/features/common';
import { useUserMap } from './useUsers';
import { userDisplayName } from './types';
import type { PagedResult } from './types';

/** Shape of the ABP ProjectMembership CRUD DTO. */
interface ProjectMembershipDto {
  id: string;
  projectId: string;
  userId: string;
  projectRole: string | null;
}

interface CreateUpdateProjectMembershipDto {
  projectId: string;
  userId: string;
  projectRole: string;
}

/**
 * Lists, adds, and removes the members of a single project. Adding a member
 * grants that user access to this project (server-side scoping keys off
 * ProjectMembership for non-ViewAll users).
 */
export function ProjectMembersTab({ projectId }: { projectId: string }) {
  const api = useApi();
  const queryClient = useQueryClient();
  const userMap = useUserMap();
  const { hasPermission } = useAuth();
  const canCreate = hasPermission(
    'DevTracker.Organization.ProjectMemberships.Create',
  );
  const canDelete = hasPermission(
    'DevTracker.Organization.ProjectMemberships.Delete',
  );

  const [userId, setUserId] = useState<string | null>(null);
  const [projectRole, setProjectRole] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  // The CRUD list endpoint has no server-side projectId filter (it takes a
  // plain PagedAndSortedResultRequestDto), so fetch and narrow client-side.
  const membershipsQuery = useQuery({
    queryKey: ['project-memberships', projectId],
    queryFn: () =>
      api.get<PagedResult<ProjectMembershipDto>>('/app/project-membership', {
        params: { MaxResultCount: 200 },
      }),
  });

  const members = useMemo(
    () =>
      (membershipsQuery.data?.items ?? []).filter(
        (m) => m.projectId === projectId,
      ),
    [membershipsQuery.data, projectId],
  );

  function resetForm() {
    setUserId(null);
    setProjectRole('');
    setFormError(null);
  }

  const createMutation = useMutation({
    mutationFn: () => {
      const body: CreateUpdateProjectMembershipDto = {
        projectId,
        userId: userId as string,
        projectRole: projectRole.trim(),
      };
      return api.post<ProjectMembershipDto>('/app/project-membership', body);
    },
    onSuccess: () => {
      toastSuccess('Member added.');
      queryClient.invalidateQueries({
        queryKey: ['project-memberships', projectId],
      });
      resetForm();
    },
    onError: (err) => setFormError(apiErrorMessage(err, 'Could not add member.')),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/app/project-membership/${id}`),
    onSuccess: () => {
      toastSuccess('Member removed.');
      queryClient.invalidateQueries({
        queryKey: ['project-memberships', projectId],
      });
    },
    onError: (err) => toastError(apiErrorMessage(err, 'Could not remove member.')),
  });

  function submit() {
    setFormError(null);
    if (!userId) {
      setFormError('Select a user.');
      return;
    }
    createMutation.mutate();
  }

  if (membershipsQuery.isLoading) {
    return (
      <div className="flex justify-center py-16">
        <Spinner className="h-6 w-6 text-primary" />
      </div>
    );
  }

  if (membershipsQuery.isError) {
    return (
      <EmptyState
        icon={Users}
        title="Couldn't load members"
        description="Something went wrong reaching the server."
        action={
          <Button variant="outline" onClick={() => membershipsQuery.refetch()}>
            Retry
          </Button>
        }
      />
    );
  }

  return (
    <div className="space-y-4">
      {canCreate && (
        <Card>
          <CardContent className="flex flex-wrap items-end gap-3 p-4">
            <div className="min-w-[220px] flex-1">
              <label className="mb-1.5 block text-sm font-medium text-foreground">
                User
              </label>
              <UserPicker
                value={userId}
                onChange={setUserId}
                placeholder="Select a user…"
              />
            </div>
            <div className="min-w-[180px] flex-1">
              <label className="mb-1.5 block text-sm font-medium text-foreground">
                Project role
              </label>
              <Input
                value={projectRole}
                onChange={(e) => setProjectRole(e.target.value)}
                placeholder="e.g. Maintainer, Contributor"
              />
            </div>
            <Button
              onClick={submit}
              isLoading={createMutation.isPending}
              disabled={!userId}
            >
              <Plus className="h-4 w-4" /> Add member
            </Button>
          </CardContent>
        </Card>
      )}

      {formError && <p className="text-sm text-danger">{formError}</p>}

      {members.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No members yet"
          description="Adding a member grants them access to this project."
        />
      ) : (
        <div className="space-y-2">
          {members.map((m) => {
            const memberName = userDisplayName(userMap.get(m.userId));
            return (
              <Card key={m.id}>
                <CardContent className="flex flex-wrap items-center justify-between gap-3 p-4">
                  <div className="flex min-w-0 items-center gap-3">
                    <Avatar name={memberName} size="sm" />
                    <div className="min-w-0">
                      <p className="truncate font-medium text-foreground">
                        {memberName}
                      </p>
                      {userMap.get(m.userId)?.email && (
                        <p className="truncate text-xs text-muted-foreground">
                          {userMap.get(m.userId)?.email}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    {m.projectRole && (
                      <Badge variant="outline">{m.projectRole}</Badge>
                    )}
                    {canDelete && (
                      <button
                        aria-label="Remove member"
                        onClick={() => deleteMutation.mutate(m.id)}
                        disabled={
                          deleteMutation.isPending &&
                          deleteMutation.variables === m.id
                        }
                        className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-danger/10 hover:text-danger disabled:opacity-50"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
