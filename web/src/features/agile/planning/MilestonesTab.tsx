import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Flag, Pencil, Plus, Trash2 } from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  CardContent,
  EmptyState,
  Input,
  Modal,
} from '@/components/ui';
import { useApi } from '@/lib/useApi';
import { useAuth } from '@/features/auth';
import { agileKeys, useMilestones, useWorkItems } from '../api';
import {
  MILESTONE_STATUS_LABELS,
  MILESTONE_STATUS_VARIANT,
  POLICIES,
} from '../constants';
import { ErrorPanel, LoadingPanel, extractApiError } from '../shared';
import { toastError, toastSuccess } from '../toast';
import {
  MilestoneStatus,
  WorkItemStatus,
  type CreateUpdateMilestoneDto,
  type MilestoneDto,
  type WorkItemDto,
} from '../types';
import { Field, formatDate, selectClass, textareaClass, toDateInput, toIso } from './parts';

interface Props {
  projectId: string;
}

const STATUS_OPTIONS = [
  MilestoneStatus.Open,
  MilestoneStatus.Reached,
  MilestoneStatus.Missed,
];

function milestoneProgress(milestoneId: string, workItems: WorkItemDto[]) {
  const associated = workItems.filter((w) => w.milestoneId === milestoneId);
  if (associated.length === 0) return { total: 0, done: 0, pct: 0 };
  const done = associated.filter(
    (w) => w.status === WorkItemStatus.Done || w.status === WorkItemStatus.Released,
  ).length;
  return {
    total: associated.length,
    done,
    pct: Math.round((done / associated.length) * 100),
  };
}

export function MilestonesTab({ projectId }: Props) {
  const api = useApi();
  const queryClient = useQueryClient();
  const { hasPermission } = useAuth();
  const canCreate = hasPermission(POLICIES.milestoneCreate);
  const canUpdate = hasPermission(POLICIES.milestoneUpdate);
  const canDelete = hasPermission(POLICIES.milestoneDelete);

  const query = useMilestones(projectId);
  const workItemsQuery = useWorkItems(projectId, { maxResultCount: 500 });
  const workItems = workItemsQuery.data?.items ?? [];

  const milestones = useMemo(
    () =>
      [...(query.data?.items ?? [])].sort((a, b) =>
        (a.dueDate ?? '').localeCompare(b.dueDate ?? ''),
      ),
    [query.data],
  );

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<MilestoneDto | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<MilestoneDto | null>(null);

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/app/milestone/${id}`),
    onSuccess: () => {
      toastSuccess('Milestone deleted');
      setConfirmDelete(null);
      queryClient.invalidateQueries({ queryKey: agileKeys.milestones(projectId) });
    },
    onError: (error) => toastError('Delete failed', extractApiError(error)),
  });

  if (query.isLoading) return <LoadingPanel label="Loading milestones…" />;
  if (query.isError)
    return <ErrorPanel error={query.error} onRetry={() => query.refetch()} />;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-foreground">Milestones</h2>
        {canCreate && (
          <Button
            size="sm"
            onClick={() => {
              setEditing(null);
              setModalOpen(true);
            }}
          >
            <Plus className="h-4 w-4" /> New milestone
          </Button>
        )}
      </div>

      {milestones.length === 0 ? (
        <EmptyState
          icon={Flag}
          title="No milestones yet"
          description="Mark key dates and track the work that must be done to reach them."
          action={
            canCreate ? (
              <Button
                size="sm"
                onClick={() => {
                  setEditing(null);
                  setModalOpen(true);
                }}
              >
                <Plus className="h-4 w-4" /> Create a milestone
              </Button>
            ) : undefined
          }
        />
      ) : (
        <ol className="relative space-y-3 border-l border-border pl-6">
          {milestones.map((m) => {
            const progress = milestoneProgress(m.id, workItems);
            return (
              <li key={m.id} className="relative">
                <span className="absolute -left-[1.9rem] top-3 h-3 w-3 rounded-full border-2 border-surface bg-primary" />
                <Card>
                  <CardContent className="flex flex-col gap-3 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <h3 className="truncate text-sm font-semibold text-foreground">
                            {m.title ?? 'Untitled milestone'}
                          </h3>
                          <Badge variant={MILESTONE_STATUS_VARIANT[m.status]}>
                            {MILESTONE_STATUS_LABELS[m.status]}
                          </Badge>
                        </div>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          Due {formatDate(m.dueDate)}
                        </p>
                        {m.description && (
                          <p className="mt-1 text-sm text-muted-foreground">
                            {m.description}
                          </p>
                        )}
                      </div>
                      <div className="flex shrink-0 items-center gap-1">
                        {canUpdate && (
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label="Edit milestone"
                            onClick={() => {
                              setEditing(m);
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
                            aria-label="Delete milestone"
                            onClick={() => setConfirmDelete(m)}
                          >
                            <Trash2 className="h-4 w-4 text-danger" />
                          </Button>
                        )}
                      </div>
                    </div>

                    <div>
                      <div className="mb-1 flex items-center justify-between text-xs text-muted-foreground">
                        <span>
                          {progress.done} / {progress.total} work items done
                        </span>
                        <span>{progress.pct}%</span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-full rounded-full bg-primary transition-all"
                          style={{ width: `${progress.pct}%` }}
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </li>
            );
          })}
        </ol>
      )}

      <MilestoneFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        projectId={projectId}
        editing={editing}
        onSaved={() =>
          queryClient.invalidateQueries({
            queryKey: agileKeys.milestones(projectId),
          })
        }
      />

      <Modal
        open={!!confirmDelete}
        onClose={() => setConfirmDelete(null)}
        title="Delete milestone"
        description={`This permanently deletes “${confirmDelete?.title ?? 'this milestone'}”.`}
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
            Delete milestone
          </Button>
        </div>
      </Modal>
    </div>
  );
}

interface FormValues {
  title: string;
  description: string;
  dueDate: string;
  status: string;
}

function MilestoneFormModal({
  open,
  onClose,
  projectId,
  editing,
  onSaved,
}: {
  open: boolean;
  onClose: () => void;
  projectId: string;
  editing: MilestoneDto | null;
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
      description: editing?.description ?? '',
      dueDate: toDateInput(editing?.dueDate),
      status: String(editing?.status ?? MilestoneStatus.Open),
    });
  }, [open, editing, reset]);

  const mutation = useMutation({
    mutationFn: (values: FormValues) => {
      const body: CreateUpdateMilestoneDto = {
        projectId,
        title: values.title.trim(),
        description: values.description.trim() || null,
        ownerId: editing?.ownerId ?? null,
        dueDate: toIso(values.dueDate),
        status: Number(values.status) as MilestoneStatus,
      };
      return editing
        ? api.put<MilestoneDto>(`/app/milestone/${editing.id}`, body)
        : api.post<MilestoneDto>('/app/milestone', body);
    },
    onSuccess: () => {
      toastSuccess(editing ? 'Milestone updated' : 'Milestone created');
      onSaved();
      onClose();
    },
    onError: (error) => toastError('Save failed', extractApiError(error)),
  });

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editing ? 'Edit milestone' : 'New milestone'}
      description="Mark a key date and track progress toward it."
    >
      <form
        onSubmit={handleSubmit((v) => mutation.mutate(v))}
        className="space-y-4 p-5"
      >
        <Field label="Title" error={errors.title?.message}>
          <Input
            placeholder="Beta launch"
            invalid={!!errors.title}
            {...register('title', { required: 'Title is required' })}
          />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Due date">
            <Input type="date" {...register('dueDate')} />
          </Field>
          <Field label="Status">
            <select className={selectClass} {...register('status')}>
              {STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {MILESTONE_STATUS_LABELS[s]}
                </option>
              ))}
            </select>
          </Field>
        </div>
        <Field label="Description">
          <textarea
            rows={3}
            className={textareaClass}
            placeholder="Optional details"
            {...register('description')}
          />
        </Field>

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" isLoading={mutation.isPending}>
            {editing ? 'Save changes' : 'Create milestone'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
