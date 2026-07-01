import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  CheckCircle2,
  ListChecks,
  Pencil,
  Plus,
  Rocket,
  Trash2,
} from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  CardContent,
  EmptyState,
  Input,
  Modal,
  Spinner,
} from '@/components/ui';
import { useApi } from '@/lib/useApi';
import { useAuth } from '@/features/auth';
import { agileKeys, useReleases, useWorkItems } from '../api';
import {
  POLICIES,
  RELEASE_STATUS_LABELS,
  RELEASE_STATUS_VARIANT,
} from '../constants';
import { ErrorPanel, LoadingPanel, extractApiError } from '../shared';
import { toastError, toastSuccess } from '../toast';
import {
  ReleaseStatus,
  type CreateUpdateReleaseDto,
  type ReleaseDto,
  type WorkItemDto,
} from '../types';
import {
  Field,
  formatDate,
  selectClass,
  textareaClass,
  toDateInput,
  toIso,
  toWorkItemUpdateDto,
} from './parts';

interface Props {
  projectId: string;
}

const STATUS_OPTIONS = [
  ReleaseStatus.Planned,
  ReleaseStatus.InProgress,
  ReleaseStatus.Released,
  ReleaseStatus.Cancelled,
];

export function ReleasesTab({ projectId }: Props) {
  const api = useApi();
  const queryClient = useQueryClient();
  const { hasPermission } = useAuth();
  const canCreate = hasPermission(POLICIES.releaseCreate);
  const canUpdate = hasPermission(POLICIES.releaseUpdate);
  const canDelete = hasPermission(POLICIES.releaseDelete);
  const canApprove = hasPermission(POLICIES.releaseApprove);
  const canRelease = hasPermission(POLICIES.releaseRelease);

  const query = useReleases(projectId);
  const workItemsQuery = useWorkItems(projectId, { maxResultCount: 500 });
  const workItems = workItemsQuery.data?.items ?? [];

  const releases = useMemo(
    () =>
      [...(query.data?.items ?? [])].sort((a, b) =>
        (b.releaseDate ?? '').localeCompare(a.releaseDate ?? ''),
      ),
    [query.data],
  );

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ReleaseDto | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<ReleaseDto | null>(null);
  const [assignRelease, setAssignRelease] = useState<ReleaseDto | null>(null);

  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: agileKeys.releases(projectId) });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/app/release/${id}`),
    onSuccess: () => {
      toastSuccess('Release deleted');
      setConfirmDelete(null);
      invalidate();
    },
    onError: (error) => toastError('Delete failed', extractApiError(error)),
  });

  const actionMutation = useMutation({
    mutationFn: ({ id, action }: { id: string; action: 'approve' | 'release' }) =>
      api.post<ReleaseDto>(`/app/release/${id}/${action}`),
    onSuccess: (_data, { action }) => {
      toastSuccess(action === 'approve' ? 'Release approved' : 'Release shipped');
      invalidate();
    },
    onError: (error, { action }) =>
      toastError(
        action === 'approve' ? 'Approve failed' : 'Release failed',
        extractApiError(error),
      ),
  });

  if (query.isLoading) return <LoadingPanel label="Loading releases…" />;
  if (query.isError)
    return <ErrorPanel error={query.error} onRetry={() => query.refetch()} />;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-foreground">Releases</h2>
        {canCreate && (
          <Button
            size="sm"
            onClick={() => {
              setEditing(null);
              setModalOpen(true);
            }}
          >
            <Plus className="h-4 w-4" /> New release
          </Button>
        )}
      </div>

      {releases.length === 0 ? (
        <EmptyState
          icon={Rocket}
          title="No releases yet"
          description="Group work into versioned releases, approve them, and ship."
          action={
            canCreate ? (
              <Button
                size="sm"
                onClick={() => {
                  setEditing(null);
                  setModalOpen(true);
                }}
              >
                <Plus className="h-4 w-4" /> Create a release
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-3">
          {releases.map((r) => {
            const count = workItems.filter((w) => w.releaseId === r.id).length;
            return (
              <Card key={r.id}>
                <CardContent className="flex flex-col gap-3 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="truncate text-sm font-semibold text-foreground">
                          {r.title ?? 'Untitled release'}
                        </h3>
                        {r.version && (
                          <Badge variant="outline">v{r.version}</Badge>
                        )}
                        <Badge variant={RELEASE_STATUS_VARIANT[r.status]}>
                          {RELEASE_STATUS_LABELS[r.status]}
                        </Badge>
                      </div>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        Target {formatDate(r.releaseDate)} · {count} work item(s)
                      </p>
                      {r.notes && (
                        <p className="mt-1 whitespace-pre-wrap text-sm text-muted-foreground">
                          {r.notes}
                        </p>
                      )}
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      {canUpdate && (
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label="Edit release"
                          onClick={() => {
                            setEditing(r);
                            setModalOpen(true);
                          }}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                      )}
                      {canDelete && (
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label="Delete release"
                          onClick={() => setConfirmDelete(r)}
                        >
                          <Trash2 className="h-4 w-4 text-danger" />
                        </Button>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {canUpdate && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setAssignRelease(r)}
                      >
                        <ListChecks className="h-4 w-4" /> Assign work items
                      </Button>
                    )}
                    {canApprove && r.status === ReleaseStatus.Planned && (
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() =>
                          actionMutation.mutate({ id: r.id, action: 'approve' })
                        }
                        isLoading={
                          actionMutation.isPending &&
                          actionMutation.variables?.id === r.id &&
                          actionMutation.variables?.action === 'approve'
                        }
                      >
                        <CheckCircle2 className="h-4 w-4" /> Approve
                      </Button>
                    )}
                    {canRelease && r.status !== ReleaseStatus.Released && (
                      <Button
                        size="sm"
                        onClick={() =>
                          actionMutation.mutate({ id: r.id, action: 'release' })
                        }
                        isLoading={
                          actionMutation.isPending &&
                          actionMutation.variables?.id === r.id &&
                          actionMutation.variables?.action === 'release'
                        }
                      >
                        <Rocket className="h-4 w-4" /> Release
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <ReleaseFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        projectId={projectId}
        editing={editing}
        onSaved={invalidate}
      />

      <AssignItemsModal
        projectId={projectId}
        release={assignRelease}
        workItems={workItems}
        onClose={() => setAssignRelease(null)}
      />

      <Modal
        open={!!confirmDelete}
        onClose={() => setConfirmDelete(null)}
        title="Delete release"
        description={`This permanently deletes “${confirmDelete?.title ?? 'this release'}”.`}
      >
        <div className="flex justify-end gap-2 p-5">
          <Button variant="ghost" onClick={() => setConfirmDelete(null)}>
            Cancel
          </Button>
          <Button
            variant="danger"
            isLoading={deleteMutation.isPending}
            onClick={() =>
              confirmDelete && deleteMutation.mutate(confirmDelete.id)
            }
          >
            Delete release
          </Button>
        </div>
      </Modal>
    </div>
  );
}

interface FormValues {
  title: string;
  version: string;
  status: string;
  releaseDate: string;
  notes: string;
}

function ReleaseFormModal({
  open,
  onClose,
  projectId,
  editing,
  onSaved,
}: {
  open: boolean;
  onClose: () => void;
  projectId: string;
  editing: ReleaseDto | null;
  onSaved: () => void;
}) {
  const api = useApi();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>();

  useEffect(() => {
    if (!open) return;
    reset({
      title: editing?.title ?? '',
      version: editing?.version ?? '',
      status: String(editing?.status ?? ReleaseStatus.Planned),
      releaseDate: toDateInput(editing?.releaseDate),
      notes: editing?.notes ?? '',
    });
  }, [open, editing, reset]);

  const mutation = useMutation({
    mutationFn: (values: FormValues) => {
      const body: CreateUpdateReleaseDto = {
        projectId,
        title: values.title.trim(),
        version: values.version.trim(),
        status: Number(values.status) as ReleaseStatus,
        releaseDate: toIso(values.releaseDate),
        notes: values.notes.trim() || null,
        ownerId: editing?.ownerId ?? null,
        description: editing?.description ?? null,
      };
      return editing
        ? api.put<ReleaseDto>(`/app/release/${editing.id}`, body)
        : api.post<ReleaseDto>('/app/release', body);
    },
    onSuccess: () => {
      toastSuccess(editing ? 'Release updated' : 'Release created');
      onSaved();
      onClose();
    },
    onError: (error) => toastError('Save failed', extractApiError(error)),
  });

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editing ? 'Edit release' : 'New release'}
      description="Version work for delivery and capture release notes."
    >
      <form
        onSubmit={handleSubmit((v) => mutation.mutate(v))}
        className="space-y-4 p-5"
      >
        <Field label="Title" error={errors.title?.message}>
          <Input
            placeholder="Q3 release"
            invalid={!!errors.title}
            {...register('title', { required: 'Title is required' })}
          />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Version" error={errors.version?.message}>
            <Input
              placeholder="1.4.0"
              invalid={!!errors.version}
              {...register('version', { required: 'Version is required' })}
            />
          </Field>
          <Field label="Status">
            <select className={selectClass} {...register('status')}>
              {STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {RELEASE_STATUS_LABELS[s]}
                </option>
              ))}
            </select>
          </Field>
        </div>
        <Field label="Target date">
          <Input type="date" {...register('releaseDate')} />
        </Field>
        <Field label="Release notes">
          <textarea
            rows={4}
            className={textareaClass}
            placeholder="What's in this release…"
            {...register('notes')}
          />
        </Field>

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" isLoading={mutation.isPending}>
            {editing ? 'Save changes' : 'Create release'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

function AssignItemsModal({
  projectId,
  release,
  workItems,
  onClose,
}: {
  projectId: string;
  release: ReleaseDto | null;
  workItems: WorkItemDto[];
  onClose: () => void;
}) {
  const api = useApi();
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: ({
      item,
      releaseId,
    }: {
      item: WorkItemDto;
      releaseId: string | null;
    }) =>
      api.put<WorkItemDto>(
        `/app/work-item/${item.id}`,
        toWorkItemUpdateDto(item, { releaseId }),
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['agile', 'work-items', projectId],
      });
    },
    onError: (error) => toastError('Update failed', extractApiError(error)),
  });

  return (
    <Modal
      open={!!release}
      onClose={onClose}
      title="Assign work items"
      description={
        release
          ? `Toggle which work items are part of “${release.title ?? 'this release'}”.`
          : undefined
      }
      className="max-w-xl"
    >
      <div className="max-h-[60vh] space-y-1 overflow-y-auto p-5">
        {workItems.length === 0 && (
          <p className="py-6 text-center text-sm text-muted-foreground">
            No work items in this project yet.
          </p>
        )}
        {release &&
          workItems.map((w) => {
            const assignedHere = w.releaseId === release.id;
            const assignedElsewhere = !!w.releaseId && !assignedHere;
            const busy =
              mutation.isPending && mutation.variables?.item.id === w.id;
            return (
              <label
                key={w.id}
                className="flex items-center gap-3 rounded-md px-2 py-2 hover:bg-surface-hover"
              >
                <input
                  type="checkbox"
                  className="h-4 w-4 rounded border-border accent-primary"
                  checked={assignedHere}
                  disabled={mutation.isPending}
                  onChange={(e) =>
                    mutation.mutate({
                      item: w,
                      releaseId: e.target.checked ? release.id : null,
                    })
                  }
                />
                <span className="min-w-0 flex-1 truncate text-sm text-foreground">
                  {w.title ?? 'Untitled'}
                </span>
                {busy && <Spinner className="h-4 w-4" />}
                {assignedElsewhere && (
                  <Badge variant="outline">In another release</Badge>
                )}
              </label>
            );
          })}
      </div>
      <div className="flex justify-end gap-2 border-t border-border p-4">
        <Button variant="ghost" onClick={onClose}>
          Done
        </Button>
      </div>
    </Modal>
  );
}
