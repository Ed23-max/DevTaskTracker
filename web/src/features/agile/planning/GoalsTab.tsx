import { useEffect, useState } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Pencil, Plus, Target, Trash2 } from 'lucide-react';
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
import { agileKeys, useGoals } from '../api';
import { GOAL_STATUS_LABELS, GOAL_STATUS_VARIANT, POLICIES } from '../constants';
import { ErrorPanel, LoadingPanel, extractApiError } from '../shared';
import { toastError, toastSuccess } from '../toast';
import {
  GoalStatus,
  type CreateUpdateGoalDto,
  type GoalDto,
} from '../types';
import { Field, formatDate, selectClass, textareaClass, toDateInput, toIso } from './parts';

interface Props {
  projectId: string;
}

const STATUS_OPTIONS = [
  GoalStatus.OnTrack,
  GoalStatus.AtRisk,
  GoalStatus.OffTrack,
  GoalStatus.Achieved,
];

function goalRollup(goal: GoalDto): number {
  const objectives = goal.objectives ?? [];
  if (objectives.length === 0) return 0;
  const sum = objectives.reduce((s, o) => s + (o.progressPercent ?? 0), 0);
  return Math.round(sum / objectives.length);
}

export function GoalsTab({ projectId }: Props) {
  const api = useApi();
  const queryClient = useQueryClient();
  const { hasPermission } = useAuth();
  const canManage = hasPermission(POLICIES.goalManage);

  const query = useGoals(projectId);
  const goals = query.data?.items ?? [];

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<GoalDto | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<GoalDto | null>(null);

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/app/goal/${id}`),
    onSuccess: () => {
      toastSuccess('Goal deleted');
      setConfirmDelete(null);
      queryClient.invalidateQueries({ queryKey: agileKeys.goals(projectId) });
    },
    onError: (error) => toastError('Delete failed', extractApiError(error)),
  });

  if (query.isLoading) return <LoadingPanel label="Loading goals…" />;
  if (query.isError)
    return <ErrorPanel error={query.error} onRetry={() => query.refetch()} />;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-foreground">Goals</h2>
        {canManage && (
          <Button
            size="sm"
            onClick={() => {
              setEditing(null);
              setModalOpen(true);
            }}
          >
            <Plus className="h-4 w-4" /> New goal
          </Button>
        )}
      </div>

      {goals.length === 0 ? (
        <EmptyState
          icon={Target}
          title="No goals yet"
          description="Define outcomes and break them into measurable objectives."
          action={
            canManage ? (
              <Button
                size="sm"
                onClick={() => {
                  setEditing(null);
                  setModalOpen(true);
                }}
              >
                <Plus className="h-4 w-4" /> Create a goal
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-3">
          {goals.map((g) => {
            const rollup = goalRollup(g);
            const objectives = g.objectives ?? [];
            return (
              <Card key={g.id}>
                <CardContent className="flex flex-col gap-3 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="truncate text-sm font-semibold text-foreground">
                          {g.title ?? 'Untitled goal'}
                        </h3>
                        <Badge variant={GOAL_STATUS_VARIANT[g.status]}>
                          {GOAL_STATUS_LABELS[g.status]}
                        </Badge>
                      </div>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        Target {formatDate(g.targetDate)}
                      </p>
                      {g.description && (
                        <p className="mt-1 text-sm text-muted-foreground">
                          {g.description}
                        </p>
                      )}
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      {canManage && (
                        <>
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label="Edit goal"
                            onClick={() => {
                              setEditing(g);
                              setModalOpen(true);
                            }}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label="Delete goal"
                            onClick={() => setConfirmDelete(g)}
                          >
                            <Trash2 className="h-4 w-4 text-danger" />
                          </Button>
                        </>
                      )}
                    </div>
                  </div>

                  <div>
                    <div className="mb-1 flex items-center justify-between text-xs text-muted-foreground">
                      <span>Overall progress</span>
                      <span>{rollup}%</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-primary transition-all"
                        style={{ width: `${rollup}%` }}
                      />
                    </div>
                  </div>

                  {objectives.length > 0 && (
                    <ul className="space-y-2 border-t border-border pt-3">
                      {objectives.map((o) => (
                        <li key={o.id} className="text-sm">
                          <div className="mb-1 flex items-center justify-between">
                            <span className="truncate text-foreground">
                              {o.title ?? 'Objective'}
                            </span>
                            <span className="text-xs text-muted-foreground">
                              {Math.round(o.progressPercent ?? 0)}%
                            </span>
                          </div>
                          <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                            <div
                              className="h-full rounded-full bg-success transition-all"
                              style={{
                                width: `${Math.min(100, Math.max(0, o.progressPercent ?? 0))}%`,
                              }}
                            />
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <GoalFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        projectId={projectId}
        editing={editing}
        onSaved={() =>
          queryClient.invalidateQueries({ queryKey: agileKeys.goals(projectId) })
        }
      />

      <Modal
        open={!!confirmDelete}
        onClose={() => setConfirmDelete(null)}
        title="Delete goal"
        description={`This permanently deletes “${confirmDelete?.title ?? 'this goal'}” and its objectives.`}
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
            Delete goal
          </Button>
        </div>
      </Modal>
    </div>
  );
}

interface FormValues {
  title: string;
  description: string;
  status: string;
  targetDate: string;
  objectives: { title: string; progressPercent: string }[];
}

function GoalFormModal({
  open,
  onClose,
  projectId,
  editing,
  onSaved,
}: {
  open: boolean;
  onClose: () => void;
  projectId: string;
  editing: GoalDto | null;
  onSaved: () => void;
}) {
  const api = useApi();
  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    defaultValues: {
      title: '',
      description: '',
      status: String(GoalStatus.OnTrack),
      targetDate: '',
      objectives: [],
    },
  });
  const { fields, append, remove } = useFieldArray({
    control,
    name: 'objectives',
  });

  useEffect(() => {
    if (!open) return;
    reset({
      title: editing?.title ?? '',
      description: editing?.description ?? '',
      status: String(editing?.status ?? GoalStatus.OnTrack),
      targetDate: toDateInput(editing?.targetDate),
      objectives: (editing?.objectives ?? []).map((o) => ({
        title: o.title ?? '',
        progressPercent: String(o.progressPercent ?? 0),
      })),
    });
  }, [open, editing, reset]);

  const mutation = useMutation({
    mutationFn: (values: FormValues) => {
      const body: CreateUpdateGoalDto = {
        projectId,
        title: values.title.trim(),
        description: values.description.trim() || null,
        ownerId: editing?.ownerId ?? null,
        status: Number(values.status) as GoalStatus,
        targetDate: toIso(values.targetDate),
        objectives: values.objectives
          .filter((o) => o.title.trim())
          .map((o) => ({
            title: o.title.trim(),
            progressPercent: Math.min(
              100,
              Math.max(0, Number(o.progressPercent) || 0),
            ),
          })),
      };
      return editing
        ? api.put<GoalDto>(`/app/goal/${editing.id}`, body)
        : api.post<GoalDto>('/app/goal', body);
    },
    onSuccess: () => {
      toastSuccess(editing ? 'Goal updated' : 'Goal created');
      onSaved();
      onClose();
    },
    onError: (error) => toastError('Save failed', extractApiError(error)),
  });

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editing ? 'Edit goal' : 'New goal'}
      description="Define an outcome and track it with measurable objectives."
      className="max-w-2xl"
    >
      <form
        onSubmit={handleSubmit((v) => mutation.mutate(v))}
        className="space-y-4 p-5"
      >
        <Field label="Title" error={errors.title?.message}>
          <Input
            placeholder="Grow activation rate"
            invalid={!!errors.title}
            {...register('title', { required: 'Title is required' })}
          />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Target date">
            <Input type="date" {...register('targetDate')} />
          </Field>
          <Field label="Status">
            <select className={selectClass} {...register('status')}>
              {STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {GOAL_STATUS_LABELS[s]}
                </option>
              ))}
            </select>
          </Field>
        </div>
        <Field label="Description">
          <textarea
            rows={2}
            className={textareaClass}
            placeholder="Optional details"
            {...register('description')}
          />
        </Field>

        <div>
          <div className="mb-2 flex items-center justify-between">
            <span className="text-sm font-medium text-foreground">
              Objectives
            </span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => append({ title: '', progressPercent: '0' })}
            >
              <Plus className="h-4 w-4" /> Add objective
            </Button>
          </div>
          <div className="space-y-2">
            {fields.length === 0 && (
              <p className="text-xs text-muted-foreground">
                Add objectives with a progress percentage to roll up goal
                progress.
              </p>
            )}
            {fields.map((field, index) => (
              <div
                key={field.id}
                className="grid grid-cols-[1fr_6rem_auto] items-center gap-2"
              >
                <Input
                  placeholder="Objective title"
                  {...register(`objectives.${index}.title` as const)}
                />
                <Input
                  type="number"
                  min={0}
                  max={100}
                  placeholder="%"
                  {...register(`objectives.${index}.progressPercent` as const)}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => remove(index)}
                  aria-label="Remove objective"
                >
                  <Trash2 className="h-4 w-4 text-danger" />
                </Button>
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" isLoading={mutation.isPending}>
            {editing ? 'Save changes' : 'Create goal'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
