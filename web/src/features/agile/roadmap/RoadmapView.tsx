import { useEffect, useMemo, useState } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  differenceInCalendarDays,
  eachMonthOfInterval,
  format,
  max as maxDate,
  min as minDate,
  parseISO,
} from 'date-fns';
import { Map as MapIcon, Plus, Trash2 } from 'lucide-react';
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
  const queryClient = useQueryClient();
  const { hasPermission } = useAuth();
  const canCreate = hasPermission(POLICIES.roadmapCreate);

  const query = useRoadmaps(projectId);
  const roadmaps = query.data?.items ?? [];

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    if (roadmaps.length === 0) return;
    if (!selectedId || !roadmaps.some((r) => r.id === selectedId)) {
      setSelectedId(roadmaps[0].id);
    }
  }, [roadmaps, selectedId]);

  const selected = roadmaps.find((r) => r.id === selectedId) ?? null;

  if (query.isLoading) return <LoadingPanel label="Loading roadmaps…" />;
  if (query.isError)
    return <ErrorPanel error={query.error} onRetry={() => query.refetch()} />;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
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
        {canCreate && (
          <Button size="sm" onClick={() => setModalOpen(true)}>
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
            canCreate ? (
              <Button size="sm" onClick={() => setModalOpen(true)}>
                <Plus className="h-4 w-4" /> Create a roadmap
              </Button>
            ) : undefined
          }
        />
      ) : selected ? (
        <RoadmapTimeline roadmap={selected} />
      ) : null}

      <RoadmapFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        projectId={projectId}
        onSaved={(created) => {
          queryClient.invalidateQueries({
            queryKey: agileKeys.roadmaps(projectId),
          });
          if (created) setSelectedId(created.id);
        }}
      />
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
                          title={`${item.title ?? 'Item'} · ${format(start, 'MMM d')} – ${format(end, 'MMM d')}`}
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
  }[];
}

function RoadmapFormModal({
  open,
  onClose,
  projectId,
  onSaved,
}: {
  open: boolean;
  onClose: () => void;
  projectId: string;
  onSaved: (created: RoadmapDto | null) => void;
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
    if (open)
      reset({
        title: '',
        description: '',
        items: [{ title: '', startDate: '', endDate: '', lane: '0' }],
      });
  }, [open, reset]);

  const mutation = useMutation({
    mutationFn: (values: RoadmapFormValues) => {
      const body: CreateUpdateRoadmapDto = {
        projectId,
        title: values.title.trim(),
        description: values.description.trim() || null,
        items: values.items
          .filter((i) => i.title.trim() && i.startDate && i.endDate)
          .map((i) => ({
            title: i.title.trim(),
            startDate: new Date(i.startDate).toISOString(),
            endDate: new Date(i.endDate).toISOString(),
            lane: Number(i.lane) || 0,
          })),
      };
      return api.post<RoadmapDto>('/app/roadmap', body);
    },
    onSuccess: (created) => {
      toastSuccess('Roadmap created');
      onSaved(created);
      onClose();
    },
    onError: (error) => toastError('Save failed', extractApiError(error)),
  });

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="New roadmap"
      description="Group initiatives into lanes and place them on a timeline."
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
                append({ title: '', startDate: '', endDate: '', lane: '0' })
              }
            >
              <Plus className="h-4 w-4" /> Add item
            </Button>
          </div>

          <div className="space-y-2">
            {fields.length === 0 && (
              <p className="text-xs text-muted-foreground">
                Add at least one item with a start and end date to draw the
                timeline.
              </p>
            )}
            {fields.map((field, index) => (
              <div
                key={field.id}
                className="grid grid-cols-1 gap-2 rounded-md border border-border p-2 sm:grid-cols-[1fr_auto_auto_auto_auto] sm:items-center"
              >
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
            ))}
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" isLoading={mutation.isPending}>
            Create roadmap
          </Button>
        </div>
      </form>
    </Modal>
  );
}
