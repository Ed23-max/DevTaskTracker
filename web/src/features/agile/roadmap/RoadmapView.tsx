import { useEffect, useMemo, useState } from 'react';
import { Controller, useFieldArray, useForm } from 'react-hook-form';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  differenceInCalendarDays,
  eachMonthOfInterval,
  format,
  max as maxDate,
  min as minDate,
  parseISO,
} from 'date-fns';
import { Map as MapIcon, Pencil, Plus, Trash2 } from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  CardContent,
  EmptyState,
  Input,
  Modal,
} from '@/components/ui';
import { WorkItemPicker } from '@/features/common';
import { useApi } from '@/lib/useApi';
import { cn } from '@/lib/utils';
import { useAuth } from '@/features/auth';
import { agileKeys, useRoadmaps } from '../api';
import { POLICIES } from '../constants';
import { ErrorPanel, LoadingPanel, extractApiError } from '../shared';
import { toastError, toastSuccess } from '../toast';
import type {
  CreateUpdateRoadmapDto,
  RoadmapDto,
  RoadmapItemDto,
} from '../types';

interface RoadmapViewProps {
  projectId: string;
}

const LANE_COLORS = [
  'rgb(var(--color-primary))',
  'rgb(var(--color-success))',
  'rgb(var(--color-warning))',
  'rgb(var(--color-danger))',
];

export function RoadmapView({ projectId }: RoadmapViewProps) {
  const api = useApi();
  const queryClient = useQueryClient();
  const { hasPermission } = useAuth();
  const canView = hasPermission('DevTracker.Agile.Roadmaps');
  const canManage = hasPermission(POLICIES.roadmapManage);

  const query = useRoadmaps(projectId, { enabled: canView });
  const roadmaps = query.data?.items ?? [];

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<RoadmapDto | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<RoadmapDto | null>(null);

  useEffect(() => {
    if (roadmaps.length === 0) return;
    if (!selectedId || !roadmaps.some((r) => r.id === selectedId)) {
      setSelectedId(roadmaps[0].id);
    }
  }, [roadmaps, selectedId]);

  const selected = roadmaps.find((r) => r.id === selectedId) ?? null;

  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: agileKeys.roadmaps(projectId) });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/app/roadmap/${id}`),
    onSuccess: () => {
      toastSuccess('Roadmap deleted');
      setConfirmDelete(null);
      invalidate();
    },
    onError: (error) => toastError('Delete failed', extractApiError(error)),
  });

  function openCreate() {
    setEditing(null);
    setModalOpen(true);
  }
  function openEdit(roadmap: RoadmapDto) {
    setEditing(roadmap);
    setModalOpen(true);
  }

  if (!canView)
    return (
      <EmptyState
        icon={MapIcon}
        title="No access to roadmaps"
        description="You don't have permission to view roadmaps for this project."
      />
    );
  if (query.isLoading) return <LoadingPanel label="Loading roadmaps…" />;
  if (query.isError)
    return <ErrorPanel error={query.error} onRetry={() => query.refetch()} />;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2">
          {roadmaps.map((r) => (
            <button
              key={r.id}
              onClick={() => setSelectedId(r.id)}
              className={cn(
                'rounded-md border px-3 py-1.5 text-sm font-medium transition-colors',
                r.id === selectedId
                  ? 'border-primary bg-primary/10 text-primary'
                  : 'border-border text-muted-foreground hover:bg-surface-hover',
              )}
            >
              {r.title ?? 'Untitled'}
            </button>
          ))}
        </div>
        {canManage && (
          <Button size="sm" onClick={openCreate}>
            <Plus className="h-4 w-4" /> New roadmap
          </Button>
        )}
      </div>

      {roadmaps.length === 0 ? (
        <EmptyState
          icon={MapIcon}
          title="No roadmaps yet"
          description="Plan initiatives across time with lanes and milestones."
          action={
            canManage ? (
              <Button size="sm" onClick={openCreate}>
                <Plus className="h-4 w-4" /> Create a roadmap
              </Button>
            ) : undefined
          }
        />
      ) : selected ? (
        <div className="space-y-3">
          {canManage && (
            <div className="flex items-center justify-end gap-2">
              <Button variant="ghost" size="sm" onClick={() => openEdit(selected)}>
                <Pencil className="h-4 w-4" /> Edit
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setConfirmDelete(selected)}
              >
                <Trash2 className="h-4 w-4 text-danger" /> Delete
              </Button>
            </div>
          )}
          <RoadmapTimeline roadmap={selected} />
        </div>
      ) : null}

      <RoadmapFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        projectId={projectId}
        editing={editing}
        onSaved={(saved) => {
          invalidate();
          if (saved) setSelectedId(saved.id);
        }}
      />

      <Modal
        open={!!confirmDelete}
        onClose={() => setConfirmDelete(null)}
        title="Delete roadmap"
        description={`This permanently deletes “${confirmDelete?.title ?? 'this roadmap'}” and its items.`}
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
            Delete roadmap
          </Button>
        </div>
      </Modal>
    </div>
  );
}

function RoadmapTimeline({ roadmap }: { roadmap: RoadmapDto }) {
  const items = useMemo(
    () => (roadmap.items ?? []).filter((i) => i.startDate && i.endDate),
    [roadmap.items],
  );

  const bounds = useMemo(() => {
    if (items.length === 0) return null;
    const starts = items.map((i) => parseISO(i.startDate));
    const ends = items.map((i) => parseISO(i.endDate));
    const start = minDate(starts);
    const end = maxDate(ends);
    const totalDays = Math.max(1, differenceInCalendarDays(end, start));
    return { start, end, totalDays };
  }, [items]);

  const lanes = useMemo(() => {
    const map = new Map<number, RoadmapItemDto[]>();
    for (const item of items) {
      const bucket = map.get(item.lane);
      if (bucket) bucket.push(item);
      else map.set(item.lane, [item]);
    }
    return [...map.entries()].sort((a, b) => a[0] - b[0]);
  }, [items]);

  if (!bounds || items.length === 0) {
    return (
      <EmptyState
        icon={MapIcon}
        title="No timeline items"
        description={
          roadmap.description ??
          'Add roadmap items with start and end dates to populate the timeline.'
        }
      />
    );
  }

  const months = eachMonthOfInterval({ start: bounds.start, end: bounds.end });

  const pct = (date: Date) =>
    (differenceInCalendarDays(date, bounds.start) / bounds.totalDays) * 100;

  return (
    <Card>
      <CardContent className="space-y-4 overflow-x-auto p-5">
        <div className="min-w-[720px]">
          {/* Month header */}
          <div className="relative mb-3 h-6 border-b border-border">
            {months.map((m) => (
              <div
                key={m.toISOString()}
                className="absolute top-0 flex h-full items-center border-l border-border pl-1 text-xs text-muted-foreground"
                style={{ left: `${pct(m)}%` }}
              >
                {format(m, 'MMM yy')}
              </div>
            ))}
          </div>

          {/* Lanes */}
          <div className="space-y-3">
            {lanes.map(([lane, laneItems]) => {
              const color = LANE_COLORS[lane % LANE_COLORS.length];
              return (
                <div key={lane} className="flex items-center gap-3">
                  <div className="w-16 shrink-0 text-xs font-medium text-muted-foreground">
                    Lane {lane + 1}
                  </div>
                  <div className="relative h-9 flex-1 rounded-md bg-muted/40">
                    {laneItems.map((item) => {
                      const start = parseISO(item.startDate);
                      const end = parseISO(item.endDate);
                      const left = pct(start);
                      const width = Math.max(2, pct(end) - left);
                      return (
                        <div
                          key={item.id}
                          className="absolute top-1 flex h-7 items-center overflow-hidden rounded px-2 text-xs font-medium text-white shadow-sm"
                          style={{
                            left: `${left}%`,
                            width: `${width}%`,
                            backgroundColor: color,
                          }}
                          title={`${item.title ?? 'Item'} · ${format(start, 'MMM d')} – ${format(end, 'MMM d')}${item.workItemId ? ' · linked to a work item' : ''}`}
                        >
                          <span className="truncate">
                            {item.title ?? 'Untitled'}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex items-center gap-2 pt-2 text-xs text-muted-foreground">
          <Badge variant="outline">{items.length} items</Badge>
          <span>
            {format(bounds.start, 'MMM d, yyyy')} –{' '}
            {format(bounds.end, 'MMM d, yyyy')}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}

interface RoadmapFormValues {
  title: string;
  description: string;
  items: {
    title: string;
    startDate: string;
    endDate: string;
    lane: string;
    workItemId: string | null;
  }[];
}

function toDateInput(iso: string | null | undefined): string {
  if (!iso) return '';
  try {
    return format(parseISO(iso), 'yyyy-MM-dd');
  } catch {
    return '';
  }
}

function RoadmapFormModal({
  open,
  onClose,
  projectId,
  editing,
  onSaved,
}: {
  open: boolean;
  onClose: () => void;
  projectId: string;
  editing: RoadmapDto | null;
  onSaved: (saved: RoadmapDto | null) => void;
}) {
  const api = useApi();
  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<RoadmapFormValues>({
    defaultValues: { title: '', description: '', items: [] },
  });
  const { fields, append, remove } = useFieldArray({ control, name: 'items' });

  useEffect(() => {
    if (!open) return;
    if (editing) {
      reset({
        title: editing.title ?? '',
        description: editing.description ?? '',
        items: (editing.items ?? []).map((i) => ({
          title: i.title ?? '',
          startDate: toDateInput(i.startDate),
          endDate: toDateInput(i.endDate),
          lane: String(i.lane ?? 0),
          workItemId: i.workItemId ?? null,
        })),
      });
    } else {
      reset({
        title: '',
        description: '',
        items: [
          { title: '', startDate: '', endDate: '', lane: '0', workItemId: null },
        ],
      });
    }
  }, [open, editing, reset]);

  const mutation = useMutation({
    mutationFn: (values: RoadmapFormValues) => {
      const body: CreateUpdateRoadmapDto = {
        projectId,
        title: values.title.trim(),
        description: values.description.trim() || null,
        ownerId: editing?.ownerId ?? null,
        items: values.items
          .filter((i) => i.title.trim() && i.startDate && i.endDate)
          .map((i) => ({
            title: i.title.trim(),
            startDate: new Date(i.startDate).toISOString(),
            endDate: new Date(i.endDate).toISOString(),
            lane: Number(i.lane) || 0,
            workItemId: i.workItemId || null,
          })),
      };
      return editing
        ? api.put<RoadmapDto>(`/app/roadmap/${editing.id}`, body)
        : api.post<RoadmapDto>('/app/roadmap', body);
    },
    onSuccess: (saved) => {
      toastSuccess(editing ? 'Roadmap updated' : 'Roadmap created');
      onSaved(saved);
      onClose();
    },
    onError: (error) => toastError('Save failed', extractApiError(error)),
  });

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editing ? 'Edit roadmap' : 'New roadmap'}
      description="Group initiatives into lanes, place them on a timeline, and optionally link each to a work item."
      className="max-w-2xl"
    >
      <form
        onSubmit={handleSubmit((v) => mutation.mutate(v))}
        className="space-y-4 p-5"
      >
        <label className="block">
          <span className="mb-1 block text-sm font-medium text-foreground">
            Title
          </span>
          <Input
            placeholder="2026 Product roadmap"
            invalid={!!errors.title}
            {...register('title', { required: 'Title is required' })}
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
            <span className="text-sm font-medium text-foreground">Items</span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                append({
                  title: '',
                  startDate: '',
                  endDate: '',
                  lane: '0',
                  workItemId: null,
                })
              }
            >
              <Plus className="h-4 w-4" /> Add item
            </Button>
          </div>

          <div className="space-y-3">
            {fields.length === 0 && (
              <p className="text-xs text-muted-foreground">
                Add at least one item with a start and end date to draw the
                timeline.
              </p>
            )}
            {fields.map((field, index) => (
              <div
                key={field.id}
                className="space-y-2 rounded-md border border-border p-3"
              >
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_auto_auto_auto_auto] sm:items-center">
                  <Input
                    placeholder="Item title"
                    {...register(`items.${index}.title` as const)}
                  />
                  <Input
                    type="date"
                    className="sm:w-auto"
                    {...register(`items.${index}.startDate` as const)}
                  />
                  <Input
                    type="date"
                    className="sm:w-auto"
                    {...register(`items.${index}.endDate` as const)}
                  />
                  <Input
                    type="number"
                    min={0}
                    className="sm:w-20"
                    placeholder="Lane"
                    {...register(`items.${index}.lane` as const)}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => remove(index)}
                    aria-label="Remove item"
                  >
                    <Trash2 className="h-4 w-4 text-danger" />
                  </Button>
                </div>
                <Controller
                  control={control}
                  name={`items.${index}.workItemId` as const}
                  render={({ field: wf }) => (
                    <WorkItemPicker
                      value={wf.value}
                      onChange={wf.onChange}
                      projectId={projectId}
                      placeholder="Link a work item (optional)"
                    />
                  )}
                />
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" isLoading={mutation.isPending}>
            {editing ? 'Save changes' : 'Create roadmap'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
