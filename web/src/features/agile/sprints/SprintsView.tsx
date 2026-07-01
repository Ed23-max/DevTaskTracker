import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { format, parseISO } from 'date-fns';
import {
  CalendarDays,
  CheckCircle2,
  Pencil,
  Play,
  Plus,
  Target,
  Timer,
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
} from '@/components/ui';
import { useApi } from '@/lib/useApi';
import { cn } from '@/lib/utils';
import { useAuth } from '@/features/auth';
import { agileKeys, useSprints } from '../api';
import { POLICIES, SPRINT_STATUS_LABELS, SPRINT_STATUS_VARIANT } from '../constants';
import { ErrorPanel, LoadingPanel, extractApiError } from '../shared';
import { toastError, toastSuccess } from '../toast';
import {
  SprintStatus,
  type CreateUpdateSprintDto,
  type SprintDto,
} from '../types';
import { BurndownChart, VelocityChart } from './SprintCharts';

interface SprintsViewProps {
  projectId: string;
}

interface SprintFormValues {
  title: string;
  goal: string;
  description: string;
  startDate: string;
  endDate: string;
  committedPoints: string;
}

function toDateInput(iso: string | null): string {
  if (!iso) return '';
  try {
    return format(parseISO(iso), 'yyyy-MM-dd');
  } catch {
    return '';
  }
}

function toIso(date: string): string | null {
  return date ? new Date(date).toISOString() : null;
}

export function SprintsView({ projectId }: SprintsViewProps) {
  const queryClient = useQueryClient();
  const { hasPermission } = useAuth();
  const api = useApi();
  const canView = hasPermission('DevTracker.Agile.Sprints');
  const canCreate = hasPermission(POLICIES.sprintCreate);
  const canEdit = hasPermission(POLICIES.sprintEdit);
  const canManage = hasPermission(POLICIES.sprintManage);
  const canDelete = hasPermission(POLICIES.sprintDelete);

  const query = useSprints(projectId, { enabled: canView });
  const sprints = useMemo(
    () => [...(query.data?.items ?? [])].sort((a, b) => a.order - b.order),
    [query.data],
  );

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<SprintDto | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<SprintDto | null>(null);

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/app/sprint/${id}`),
    onSuccess: () => {
      toastSuccess('Sprint deleted');
      setConfirmDelete(null);
      queryClient.invalidateQueries({ queryKey: agileKeys.sprints(projectId) });
    },
    onError: (error) => toastError('Delete failed', extractApiError(error)),
  });

  const activeSprint =
    sprints.find((s) => s.status === SprintStatus.Active) ??
    sprints.find((s) => s.status === SprintStatus.Planned) ??
    sprints[0] ??
    null;

  function openCreate() {
    setEditing(null);
    setModalOpen(true);
  }
  function openEdit(sprint: SprintDto) {
    setEditing(sprint);
    setModalOpen(true);
  }

  if (!canView)
    return (
      <EmptyState
        icon={Timer}
        title="No access to sprints"
        description="You don't have permission to view sprints for this project."
      />
    );
  if (query.isLoading) return <LoadingPanel label="Loading sprints…" />;
  if (query.isError)
    return <ErrorPanel error={query.error} onRetry={() => query.refetch()} />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-foreground">Sprints</h2>
        {canCreate && (
          <Button size="sm" onClick={openCreate}>
            <Plus className="h-4 w-4" /> New sprint
          </Button>
        )}
      </div>

      {sprints.length === 0 ? (
        <EmptyState
          icon={Timer}
          title="No sprints yet"
          description="Plan work into time-boxed sprints to track progress and velocity."
          action={
            canCreate ? (
              <Button size="sm" onClick={openCreate}>
                <Plus className="h-4 w-4" /> Create your first sprint
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-3">
          {sprints.map((sprint) => (
            <SprintRow
              key={sprint.id}
              sprint={sprint}
              projectId={projectId}
              canEdit={canEdit}
              canManage={canManage}
              canDelete={canDelete}
              onEdit={() => openEdit(sprint)}
              onDelete={() => setConfirmDelete(sprint)}
            />
          ))}
        </div>
      )}

      {activeSprint && (
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          <BurndownChart sprintId={activeSprint.id} />
          <VelocityChart projectId={projectId} />
        </div>
      )}

      <SprintFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        projectId={projectId}
        editing={editing}
        nextOrder={sprints.length}
        onSaved={() =>
          queryClient.invalidateQueries({ queryKey: agileKeys.sprints(projectId) })
        }
      />

      <Modal
        open={!!confirmDelete}
        onClose={() => setConfirmDelete(null)}
        title="Delete sprint"
        description={`This permanently deletes “${confirmDelete?.title ?? 'this sprint'}”. Work items assigned to it are not deleted.`}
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
            Delete sprint
          </Button>
        </div>
      </Modal>
    </div>
  );
}

function SprintRow({
  sprint,
  projectId,
  canEdit,
  canManage,
  canDelete,
  onEdit,
  onDelete,
}: {
  sprint: SprintDto;
  projectId: string;
  canEdit: boolean;
  canManage: boolean;
  canDelete: boolean;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const api = useApi();
  const queryClient = useQueryClient();

  const transition = useMutation({
    mutationFn: (action: 'start' | 'complete') =>
      api.post<SprintDto>(`/app/sprint/${sprint.id}/${action}`),
    onSuccess: (_data, action) => {
      toastSuccess(action === 'start' ? 'Sprint started' : 'Sprint completed');
      queryClient.invalidateQueries({ queryKey: agileKeys.sprints(projectId) });
      queryClient.invalidateQueries({ queryKey: agileKeys.velocity(projectId) });
      queryClient.invalidateQueries({ queryKey: agileKeys.burndown(sprint.id) });
    },
    onError: (error, action) =>
      toastError(
        action === 'start' ? 'Could not start sprint' : 'Could not complete sprint',
        extractApiError(error),
      ),
  });

  const range =
    sprint.startDate || sprint.endDate
      ? `${sprint.startDate ? format(parseISO(sprint.startDate), 'MMM d') : '—'} → ${sprint.endDate ? format(parseISO(sprint.endDate), 'MMM d') : '—'}`
      : 'No dates set';

  return (
    <Card
      className={cn(
        sprint.status === SprintStatus.Active && 'border-primary/50',
      )}
    >
      <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="truncate text-sm font-semibold text-foreground">
              {sprint.title ?? 'Untitled sprint'}
            </h3>
            <Badge variant={SPRINT_STATUS_VARIANT[sprint.status]}>
              {SPRINT_STATUS_LABELS[sprint.status]}
            </Badge>
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <CalendarDays className="h-3.5 w-3.5" /> {range}
            </span>
            {sprint.committedPoints != null && (
              <span className="inline-flex items-center gap-1">
                <Target className="h-3.5 w-3.5" /> {sprint.committedPoints} pts
                committed
              </span>
            )}
            {sprint.goal && (
              <span className="truncate italic">“{sprint.goal}”</span>
            )}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {canEdit && (
            <Button variant="ghost" size="sm" onClick={onEdit}>
              <Pencil className="h-4 w-4" /> Edit
            </Button>
          )}
          {canManage && sprint.status === SprintStatus.Planned && (
            <Button
              size="sm"
              onClick={() => transition.mutate('start')}
              isLoading={transition.isPending}
            >
              <Play className="h-4 w-4" /> Start
            </Button>
          )}
          {canManage && sprint.status === SprintStatus.Active && (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => transition.mutate('complete')}
              isLoading={transition.isPending}
            >
              <CheckCircle2 className="h-4 w-4" /> Complete
            </Button>
          )}
          {canDelete && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onDelete}
              aria-label="Delete sprint"
            >
              <Trash2 className="h-4 w-4 text-danger" />
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function SprintFormModal({
  open,
  onClose,
  projectId,
  editing,
  nextOrder,
  onSaved,
}: {
  open: boolean;
  onClose: () => void;
  projectId: string;
  editing: SprintDto | null;
  nextOrder: number;
  onSaved: () => void;
}) {
  const api = useApi();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<SprintFormValues>();

  useEffect(() => {
    if (!open) return;
    reset({
      title: editing?.title ?? '',
      goal: editing?.goal ?? '',
      description: editing?.description ?? '',
      startDate: toDateInput(editing?.startDate ?? null),
      endDate: toDateInput(editing?.endDate ?? null),
      committedPoints:
        editing?.committedPoints != null ? String(editing.committedPoints) : '',
    });
  }, [open, editing, reset]);

  const mutation = useMutation({
    mutationFn: (values: SprintFormValues) => {
      const body: CreateUpdateSprintDto = {
        projectId,
        title: values.title.trim(),
        goal: values.goal.trim() || null,
        description: values.description.trim() || null,
        startDate: toIso(values.startDate),
        endDate: toIso(values.endDate),
        committedPoints: values.committedPoints
          ? Number(values.committedPoints)
          : null,
        order: editing?.order ?? nextOrder,
      };
      return editing
        ? api.put<SprintDto>(`/app/sprint/${editing.id}`, body)
        : api.post<SprintDto>('/app/sprint', body);
    },
    onSuccess: () => {
      toastSuccess(editing ? 'Sprint updated' : 'Sprint created');
      onSaved();
      onClose();
    },
    onError: (error) => toastError('Save failed', extractApiError(error)),
  });

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editing ? 'Edit sprint' : 'New sprint'}
      description="Time-box a set of work items and track progress with burndown."
    >
      <form
        onSubmit={handleSubmit((v) => mutation.mutate(v))}
        className="space-y-4 p-5"
      >
        <Field label="Title" error={errors.title?.message}>
          <Input
            placeholder="Sprint 1"
            invalid={!!errors.title}
            {...register('title', { required: 'Title is required' })}
          />
        </Field>
        <Field label="Goal">
          <Input placeholder="Sprint goal (optional)" {...register('goal')} />
        </Field>
        <Field label="Description">
          <textarea
            rows={2}
            className="flex w-full rounded-md border border-border bg-input px-3 py-2 text-sm text-foreground shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
            placeholder="Optional details"
            {...register('description')}
          />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Start date">
            <Input type="date" {...register('startDate')} />
          </Field>
          <Field label="End date">
            <Input type="date" {...register('endDate')} />
          </Field>
        </div>
        <Field label="Committed points">
          <Input
            type="number"
            min={0}
            step="0.5"
            placeholder="0"
            {...register('committedPoints')}
          />
        </Field>

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" isLoading={mutation.isPending}>
            {editing ? 'Save changes' : 'Create sprint'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-foreground">
        {label}
      </span>
      {children}
      {error && <span className="mt-1 block text-xs text-danger">{error}</span>}
    </label>
  );
}
