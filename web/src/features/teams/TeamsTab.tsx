import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, UserPlus, Users, X } from 'lucide-react';
import {
  Avatar,
  Badge,
  Button,
  Card,
  CardContent,
  Input,
  Modal,
} from '@/components/ui';
import { useApi } from '@/lib/useApi';
import { useAuth } from '@/features/auth';
import { UserPicker, toastError } from '@/features/common';
import { useUserMap } from '@/features/hierarchy/useUsers';
import { userDisplayName } from '@/features/hierarchy/types';
import { AsyncSection } from './AsyncSection';
import type {
  AddTeamMemberDto,
  CreateUpdateTeamDto,
  DepartmentDto,
  PagedResult,
  TeamDto,
} from './types';

interface TeamForm {
  title: string;
  description: string;
  departmentId: string;
}

interface MemberForm {
  userId: string;
  roleInTeam: string;
}

export function TeamsTab() {
  const api = useApi();
  const queryClient = useQueryClient();
  const { hasPermission } = useAuth();
  const canCreate = hasPermission('DevTracker.Organization.Teams.Create');
  const canManageMembers = hasPermission(
    'DevTracker.Organization.Teams.ManageMembers',
  );
  const [createOpen, setCreateOpen] = useState(false);
  const [memberTeam, setMemberTeam] = useState<TeamDto | null>(null);

  const teamsQuery = useQuery({
    queryKey: ['teams'],
    queryFn: () =>
      api.get<PagedResult<TeamDto>>('/app/team', {
        params: { MaxResultCount: 100, Sorting: 'title' },
      }),
  });

  const deptsQuery = useQuery({
    queryKey: ['departments'],
    queryFn: () =>
      api.get<PagedResult<DepartmentDto>>('/app/department', {
        params: { MaxResultCount: 100, Sorting: 'title' },
      }),
  });

  const userMap = useUserMap();
  const teams = teamsQuery.data?.items ?? [];
  const departments = deptsQuery.data?.items ?? [];
  const deptName = new Map(departments.map((d) => [d.id, d.title ?? '—']));

  const createForm = useForm<TeamForm>({
    defaultValues: { title: '', description: '', departmentId: '' },
  });

  const createMutation = useMutation({
    mutationFn: (values: TeamForm) => {
      const body: CreateUpdateTeamDto = {
        title: values.title.trim(),
        description: values.description.trim() || null,
        departmentId: values.departmentId || null,
      };
      return api.post<TeamDto>('/app/team', body);
    },
    onSuccess: () => {
      setCreateOpen(false);
      createForm.reset();
      queryClient.invalidateQueries({ queryKey: ['teams'] });
    },
  });

  const memberForm = useForm<MemberForm>({
    defaultValues: { userId: '', roleInTeam: '' },
  });

  const addMemberMutation = useMutation({
    mutationFn: ({ teamId, values }: { teamId: string; values: MemberForm }) => {
      const body: AddTeamMemberDto = {
        userId: values.userId.trim(),
        roleInTeam: values.roleInTeam.trim(),
      };
      return api.post(`/app/team/${teamId}/member`, body);
    },
    onSuccess: () => {
      memberForm.reset();
      queryClient.invalidateQueries({ queryKey: ['teams'] });
    },
    onError: () => toastError('Could not add the member.'),
  });

  // Remove-member keeps userId as a PATH segment per swagger
  // (DELETE /app/team/{id}/member/{userId}).
  const removeMemberMutation = useMutation({
    mutationFn: ({ teamId, userId }: { teamId: string; userId: string }) =>
      api.delete(`/app/team/${teamId}/member/${userId}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['teams'] }),
    onError: () => toastError('Could not remove the member.'),
  });

  // Keep the open member modal's team object in sync with refetched data.
  const activeTeam = memberTeam
    ? teams.find((t) => t.id === memberTeam.id) ?? memberTeam
    : null;

  return (
    <div className="space-y-4">
      {canCreate && (
        <div className="flex justify-end">
          <Button size="sm" onClick={() => setCreateOpen(true)}>
            <Plus className="h-4 w-4" /> New team
          </Button>
        </div>
      )}

      <AsyncSection
        isLoading={teamsQuery.isLoading}
        isError={teamsQuery.isError}
        isEmpty={teams.length === 0}
        onRetry={() => teamsQuery.refetch()}
        emptyIcon={Users}
        emptyTitle="No teams yet"
        emptyDescription="Create a team to group members and assign work."
      >
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {teams.map((team) => {
            const members = team.members ?? [];
            return (
              <Card key={team.id}>
                <CardContent className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="truncate text-base font-semibold text-foreground">
                        {team.title ?? 'Untitled team'}
                      </h3>
                      {team.description && (
                        <p className="mt-1 text-sm text-muted-foreground">
                          {team.description}
                        </p>
                      )}
                    </div>
                    {team.departmentId && (
                      <Badge variant="outline">
                        {deptName.get(team.departmentId) ?? 'Department'}
                      </Badge>
                    )}
                  </div>

                  <div className="mt-4 flex items-center justify-between">
                    <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                      {members.length} member{members.length === 1 ? '' : 's'}
                    </span>
                    {canManageMembers && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          memberForm.reset();
                          setMemberTeam(team);
                        }}
                      >
                        <UserPlus className="h-4 w-4" /> Manage
                      </Button>
                    )}
                  </div>

                  {members.length > 0 && (
                    <ul className="mt-3 space-y-2">
                      {members.map((m) => {
                        const memberName = userDisplayName(userMap.get(m.userId));
                        return (
                        <li
                          key={m.id}
                          className="flex items-center gap-2 rounded-md border border-border px-3 py-2"
                        >
                          <Avatar name={memberName} size="sm" />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm text-foreground">
                              {memberName}
                            </p>
                            {m.roleInTeam && (
                              <p className="text-xs text-muted-foreground">
                                {m.roleInTeam}
                              </p>
                            )}
                          </div>
                        </li>
                        );
                      })}
                    </ul>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      </AsyncSection>

      {/* Create team modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="New team"
      >
        <form
          onSubmit={createForm.handleSubmit((values) =>
            createMutation.mutate(values),
          )}
          className="space-y-4 p-5"
        >
          <div>
            <label className="mb-1.5 block text-sm font-medium text-foreground">
              Title
            </label>
            <Input
              invalid={!!createForm.formState.errors.title}
              placeholder="e.g. Platform Squad"
              {...createForm.register('title', { required: true })}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-foreground">
              Description
            </label>
            <Input
              placeholder="Optional"
              {...createForm.register('description')}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-foreground">
              Department
            </label>
            <select
              className="h-10 w-full appearance-none rounded-md border border-border bg-input px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
              {...createForm.register('departmentId')}
            >
              <option value="">None</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.title ?? 'Untitled'}
                </option>
              ))}
            </select>
          </div>
          {createMutation.isError && (
            <p className="text-sm text-danger">Could not create team.</p>
          )}
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setCreateOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" isLoading={createMutation.isPending}>
              Create
            </Button>
          </div>
        </form>
      </Modal>

      {/* Manage members modal */}
      <Modal
        open={!!activeTeam}
        onClose={() => setMemberTeam(null)}
        title={activeTeam?.title ?? 'Team members'}
        description="Add or remove members and their roles."
      >
        {activeTeam && (
          <div className="space-y-4 p-5">
            <ul className="space-y-2">
              {(activeTeam.members ?? []).length === 0 && (
                <li className="rounded-md border border-dashed border-border px-3 py-4 text-center text-sm text-muted-foreground">
                  No members yet.
                </li>
              )}
              {(activeTeam.members ?? []).map((m) => (
                <li
                  key={m.id}
                  className="flex items-center gap-2 rounded-md border border-border px-3 py-2"
                >
                  <Avatar name={userDisplayName(userMap.get(m.userId))} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm text-foreground">
                      {userDisplayName(userMap.get(m.userId))}
                    </p>
                    {m.roleInTeam && (
                      <p className="text-xs text-muted-foreground">
                        {m.roleInTeam}
                      </p>
                    )}
                  </div>
                  <button
                    aria-label="Remove member"
                    onClick={() =>
                      removeMemberMutation.mutate({
                        teamId: activeTeam.id,
                        userId: m.userId,
                      })
                    }
                    disabled={removeMemberMutation.isPending}
                    className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-danger/10 hover:text-danger disabled:opacity-50"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>

            <form
              onSubmit={memberForm.handleSubmit((values) =>
                addMemberMutation.mutate({ teamId: activeTeam.id, values }),
              )}
              className="space-y-3 border-t border-border pt-4"
            >
              <div>
                <label className="mb-1.5 block text-sm font-medium text-foreground">
                  User
                </label>
                <input
                  type="hidden"
                  {...memberForm.register('userId', { required: true })}
                />
                <UserPicker
                  value={memberForm.watch('userId') || null}
                  onChange={(id) =>
                    memberForm.setValue('userId', id ?? '', {
                      shouldValidate: true,
                    })
                  }
                  placeholder="Select a user…"
                />
                {memberForm.formState.errors.userId && (
                  <p className="mt-1 text-xs text-danger">
                    Select a user to add.
                  </p>
                )}
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-foreground">
                  Role in team
                </label>
                <Input
                  placeholder="e.g. Developer"
                  {...memberForm.register('roleInTeam')}
                />
              </div>
              {addMemberMutation.isError && (
                <p className="text-sm text-danger">Could not add member.</p>
              )}
              <Button
                type="submit"
                className="w-full"
                isLoading={addMemberMutation.isPending}
              >
                <UserPlus className="h-4 w-4" /> Add member
              </Button>
            </form>
          </div>
        )}
      </Modal>
    </div>
  );
}
