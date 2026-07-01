import { useEffect } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2 } from 'lucide-react';
import { Button, Input, Modal } from '@/components/ui';
import { useApi } from '@/lib/useApi';
import { agileKeys } from '../api';
import { STATUS_COLUMNS } from '../constants';
import { extractApiError } from '../shared';
import { toastError, toastSuccess } from '../toast';
import {
  BoardType,
  WorkItemStatus,
  type BoardDto,
  type CreateUpdateBoardDto,
} from '../types';

interface BoardFormValues {
  title: string;
  description: string;
  columns: {
    name: string;
    mappedStatus: string;
    wipLimit: string;
  }[];
}

function defaultColumns(): BoardFormValues['columns'] {
  return STATUS_COLUMNS.map((c) => ({
    name: c.label,
    mappedStatus: String(c.status),
    wipLimit: '0',
  }));
}

/** Create / edit a project board and its columns (name, mapped status, WIP). */
export function BoardConfigModal({
  open,
  onClose,
  projectId,
  editing,
}: {
  open: boolean;
  onClose: () => void;
  projectId: string;
  editing: BoardDto | null;
}) {
  const api = useApi();
  const queryClient = useQueryClient();
  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<BoardFormValues>({
    defaultValues: { title: '', description: '', columns: [] },
  });
  const { fields, append, remove } = useFieldArray({ control, name: 'columns' });

  useEffect(() => {
    if (!open) return;
    if (editing) {
      const cols = [...(editing.columns ?? [])].sort(
        (a, b) => a.order - b.order,
      );
      reset({
        title: editing.title ?? '',
        description: editing.description ?? '',
        columns:
          cols.length > 0
            ? cols.map((c) => ({
                name: c.name ?? '',
                mappedStatus: String(c.mappedStatus),
                wipLimit: String(c.wipLimit ?? 0),
              }))
            : defaultColumns(),
      });
    } else {
      reset({ title: 'Board', description: '', columns: defaultColumns() });
    }
  }, [open, editing, reset]);

  const mutation = useMutation({
    mutationFn: (values: BoardFormValues) => {
      const body: CreateUpdateBoardDto = {
        projectId,
        title: values.title.trim(),
        description: values.description.trim() || null,
        ownerId: editing?.ownerId ?? null,
        type: editing?.type ?? BoardType.Kanban,
        columns: values.columns
          .filter((c) => c.name.trim())
          .map((c, index) => ({
            name: c.name.trim(),
            mappedStatus: Number(c.mappedStatus) as WorkItemStatus,
            order: index,
            wipLimit: Number(c.wipLimit) || 0,
          })),
      };
      return editing
        ? api.put<BoardDto>(`/app/board/${editing.id}`, body)
        : api.post<BoardDto>('/app/board', body);
    },
    onSuccess: () => {
      toastSuccess(editing ? 'Board updated' : 'Board created');
      queryClient.invalidateQueries({ queryKey: agileKeys.boards(projectId) });
      onClose();
    },
    onError: (error) => toastError('Save failed', extractApiError(error)),
  });

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editing ? 'Configure board' : 'Create board'}
      description="Define the columns shown on the board, the work-item status each maps to, and an optional WIP limit."
      className="max-w-2xl"
    >
      <form
        onSubmit={handleSubmit((v) => mutation.mutate(v))}
        className="space-y-4 p-5"
      >
        <label className="block">
          <span className="mb-1 block text-sm font-medium text-foreground">
            Board name
          </span>
          <Input
            placeholder="Delivery board"
            invalid={!!errors.title}
            {...register('title', { required: 'Name is required' })}
          />
          {errors.title && (
            <span className="mt-1 block text-xs text-danger">
              {errors.title.message}
            </span>
          )}
        </label>

        <label className="block">
          <span className="mb-1 block text-sm font-medium text-foreground">
            Description
          </span>
          <Input placeholder="Optional" {...register('description')} />
        </label>

        <div>
          <div className="mb-2 flex items-center justify-between">
            <span className="text-sm font-medium text-foreground">Columns</span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                append({
                  name: '',
                  mappedStatus: String(WorkItemStatus.Assigned),
                  wipLimit: '0',
                })
              }
            >
              <Plus className="h-4 w-4" /> Add column
            </Button>
          </div>

          <div className="grid grid-cols-[1.5fr_1.5rem] items-center gap-2 px-1 pb-1 text-xs font-medium text-muted-foreground">
            <div className="grid grid-cols-[1fr_1fr_5rem] gap-2">
              <span>Column name</span>
              <span>Maps to status</span>
              <span>WIP</span>
            </div>
            <span />
          </div>

          <div className="space-y-2">
            {fields.map((field, index) => (
              <div
                key={field.id}
                className="grid grid-cols-[1.5fr_1.5rem] items-center gap-2"
              >
                <div className="grid grid-cols-[1fr_1fr_5rem] gap-2">
                  <Input
                    placeholder="Column name"
                    {...register(`columns.${index}.name` as const)}
                  />
                  <select
                    className="flex h-10 w-full rounded-md border border-border bg-input px-3 py-2 text-sm text-foreground shadow-sm focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
                    {...register(`columns.${index}.mappedStatus` as const)}
                  >
                    {STATUS_COLUMNS.map((c) => (
                      <option key={c.status} value={c.status}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                  <Input
                    type="number"
                    min={0}
                    placeholder="0"
                    {...register(`columns.${index}.wipLimit` as const)}
                  />
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => remove(index)}
                  aria-label="Remove column"
                >
                  <Trash2 className="h-4 w-4 text-danger" />
                </Button>
              </div>
            ))}
            {fields.length === 0 && (
              <p className="text-xs text-muted-foreground">
                Add at least one column. Set WIP to 0 for no limit.
              </p>
            )}
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" isLoading={mutation.isPending}>
            {editing ? 'Save board' : 'Create board'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
