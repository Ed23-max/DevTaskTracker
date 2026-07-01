import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { FolderKanban, Plus, X } from 'lucide-react';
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
import { Combobox, UserPicker, toastError, toastSuccess } from '@/features/common';
import { useUserMap } from '@/features/hierarchy/useUsers';
import { userDisplayName } from '@/features/hierarchy/types';
import { AsyncSection } from './AsyncSection';
import type {
  CreateUpdateProjectMembershipDto,
  PagedResult,
  ProjectLiteDto,
  ProjectMembershipDto,
} from './types';

const DUPLICATE_CODE = 'DevTracker.Organization:DuplicateProjectMembership';

interface MembershipForm {
  projectRole: string;
}

/** ABP surfaces the domain error code in the response body. */
function errorCodeOf(err: unknown): string | undefined {
  if (err instanceof AxiosError) {
    const data = err.response?.data as
      | { error?: { code?: string } }
      | undefined;
    return data?.error?.code;
  }
  return undefined;
}

export function MembershipsTab() {
  const api = useApi();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const userMap = useUserMap();
  const { hasPermission } = useAuth();
  const canCreate = hasPermission(
    'DevTracker.Organization.ProjectMemberships.Create',
  );
  const canDelete = hasPermission(
    'DevTracker.Organization.ProjectMemberships.Delete',
  );

  const [open, setOpen] = useState(false);
  const [projectId, setProjectId] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const membershipsQuery = useQuery({
    queryKey: ['project-memberships'],
    queryFn: () =>
      api.get<PagedResult<ProjectMembershipDto>>('/app/project-membership', {
        params: { MaxResultCount: 200 },
      }),
  });

  const projectsQuery = useQuery({
    queryKey: ['projects', 'lite'],
    queryFn: () =>
      api.get<PagedResult<ProjectLiteDto>>('/app/project', {
        params: { MaxResultCount: 200, Sorting: 'title' },
      }),
  });

  const memberships = membershipsQuery.data?.items ?? [];
  const projects = projectsQuery.data?.items ?? [];
  const projectName = useMemo(
    () => new Map(projects.map((p) => [p.id, p.title ?? p.key ?? 'Untitled project'])),
    [projects],
  );
  const projectOptions = useMemo(
    () =>
      projects.map((p) => ({
        value: p.id,
        label: p.title ?? 'Untitled project',
        hint: p.key ?? undefined,
      })),
    [projects],
  );

  const form = useForm<MembershipForm>({ defaultValues: { projectRole: '' } });

  function closeModal() {
    setOpen(false);
    setProjectId(null);
    setUserId(null);
    setFormError(null);
    form.reset();
  }

  const createMutation = useMutation({
    mutationFn: (values: MembershipForm) => {
      const body: CreateUpdateProjectMembershipDto = {
        projectId: projectId as string,
        userId: userId as string,
        projectRole: values.projectRole.trim(),
      };
      return api.post<ProjectMembershipDto>('/app/project-membership', body);
    },
    onSuccess: () => {
      toastSuccess('Membership assigned.');
      queryClient.invalidateQueries({ queryKey: ['project-memberships'] });
      closeModal();
    },
    onError: (err) => {
      if (errorCodeOf(err) === DUPLICATE_CODE) {
        setFormError('This user is already a member of that project.');
      } else {
        setFormError('Could not assign the membership.');
      }
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/app/project-membership/${id}`),
    onSuccess: () => {
      toastSuccess('Membership removed.');
      queryClient.invalidateQueries({ queryKey: ['project-memberships'] });
    },
    onError: () => toastError('Could not remove the membership.'),
  });

  function submit(values: MembershipForm) {
    setFormError(null);
    if (!projectId) {
      setFormError('Select a project.');
      return;
    }
    if (!userId) {
      setFormError('Select a user.');
      return;
    }
    createMutation.mutate(values);
  }

  return (
    <div className="space-y-4">
      {canCreate && (
        <div className="flex justify-end">
          <Button size="sm" onClick={() => setOpen(true)}>
            <Plus className="h-4 w-4" /> Assign membership
          </Button>
        </div>
      )}

      <AsyncSection
        isLoading={membershipsQuery.isLoading}
        isError={membershipsQuery.isError}
        isEmpty={memberships.length === 0}
        onRetry={() => membershipsQuery.refetch()}
        emptyIcon={FolderKanban}
        emptyTitle="No project memberships"
        emptyDescription="Assign users to projects and give them a project role."
      >
        <div className="space-y-2">
          {memberships.map((m) => {
            const memberName = userDisplayName(userMap.get(m.userId));
            const openProject = () => navigate(`/projects/${m.projectId}`);
            return (
            <Card key={m.id}>
              <CardContent className="flex flex-wrap items-center justify-between gap-3 p-4">
                <div className="flex min-w-0 items-center gap-3">
                  <Avatar name={memberName} size="sm" />
                  <div className="min-w-0">
                    <button
                      type="button"
                      onClick={openProject}
                      className="block truncate text-left font-medium text-foreground hover:text-primary hover:underline"
                    >
                      {projectName.get(m.projectId) ?? 'Unknown project'}
                    </button>
                    <p className="truncate text-xs text-muted-foreground">
                      {memberName}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  {m.projectRole && (
                    <Badge variant="outline">{m.projectRole}</Badge>
                  )}
                  {canDelete && (
                    <button
                      aria-label="Remove membership"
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
      </AsyncSection>

      <Modal
        open={open}
        onClose={closeModal}
        title="Assign project membership"
        description="Pick a project and user, then set their project role."
      >
        <form onSubmit={form.handleSubmit(submit)} className="space-y-4 p-5">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-foreground">
              Project
            </label>
            <Combobox
              value={projectId}
              onChange={setProjectId}
              options={projectOptions}
              loading={projectsQuery.isLoading}
              placeholder="Select a project…"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-foreground">
              User
            </label>
            <UserPicker
              value={userId}
              onChange={setUserId}
              placeholder="Select a user…"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-foreground">
              Project role
            </label>
            <Input
              invalid={!!form.formState.errors.projectRole}
              placeholder="e.g. Maintainer, Contributor"
              {...form.register('projectRole', { required: true })}
            />
          </div>
          {formError && <p className="text-sm text-danger">{formError}</p>}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={closeModal}>
              Cancel
            </Button>
            <Button type="submit" isLoading={createMutation.isPending}>
              Assign
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
