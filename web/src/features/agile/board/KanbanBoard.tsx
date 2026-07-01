import { useMemo, useState } from 'react';
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { LayoutGrid } from 'lucide-react';
import { EmptyState } from '@/components/ui';
import { useApi } from '@/lib/useApi';
import { cn } from '@/lib/utils';
import { useAuth } from '@/features/auth';
import { agileKeys, useWorkItems } from '../api';
import { POLICIES, STATUS_COLUMNS } from '../constants';
import { ErrorPanel, LoadingPanel } from '../shared';
import { toastError, toastSuccess } from '../toast';
import type { PagedResult, WorkItemDto, WorkItemStatus } from '../types';
import { WorkItemCard } from './WorkItemCard';

interface KanbanBoardProps {
  projectId: string;
}

function DraggableCard({
  item,
  disabled,
}: {
  item: WorkItemDto;
  disabled: boolean;
}) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: item.id,
    data: { status: item.status },
    disabled,
  });

  return (
    <WorkItemCard
      ref={setNodeRef}
      item={item}
      dragging={isDragging}
      withHandle={!disabled}
      handleProps={disabled ? undefined : { ...attributes, ...listeners }}
    />
  );
}

function Column({
  status,
  label,
  items,
  canDrop,
}: {
  status: WorkItemStatus;
  label: string;
  items: WorkItemDto[];
  canDrop: boolean;
}) {
  const { setNodeRef, isOver } = useDroppable({
    id: `status-${status}`,
    data: { status },
    disabled: !canDrop,
  });

  return (
    <div className="flex w-72 shrink-0 flex-col">
      <div className="mb-2 flex items-center justify-between px-1">
        <h3 className="text-sm font-semibold text-foreground">{label}</h3>
        <span className="inline-flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-muted px-1.5 text-xs font-medium text-muted-foreground">
          {items.length}
        </span>
      </div>
      <div
        ref={setNodeRef}
        className={cn(
          'flex min-h-[8rem] flex-1 flex-col gap-2 rounded-lg border border-dashed border-transparent bg-muted/40 p-2 transition-colors',
          isOver && canDrop && 'border-primary/60 bg-primary/5',
        )}
      >
        {items.length === 0 ? (
          <p className="px-2 py-6 text-center text-xs text-muted-foreground">
            No items
          </p>
        ) : (
          items.map((item) => (
            <DraggableCard key={item.id} item={item} disabled={!canDrop} />
          ))
        )}
      </div>
    </div>
  );
}

export function KanbanBoard({ projectId }: KanbanBoardProps) {
  const api = useApi();
  const queryClient = useQueryClient();
  const { hasPermission } = useAuth();
  const canMove = hasPermission(POLICIES.workItemMove);

  const query = useWorkItems(projectId, { maxResultCount: 500 });
  const items = query.data?.items;

  const [activeId, setActiveId] = useState<string | null>(null);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
  );

  const grouped = useMemo(() => {
    const map = new Map<WorkItemStatus, WorkItemDto[]>();
    for (const col of STATUS_COLUMNS) map.set(col.status, []);
    for (const item of items ?? []) {
      const bucket = map.get(item.status);
      if (bucket) bucket.push(item);
      else map.set(item.status, [item]);
    }
    for (const bucket of map.values()) {
      bucket.sort((a, b) => a.order - b.order);
    }
    return map;
  }, [items]);

  const activeItem = items?.find((i) => i.id === activeId) ?? null;

  const mutation = useMutation({
    mutationFn: ({
      id,
      target,
    }: {
      id: string;
      target: WorkItemStatus;
      previous: WorkItemStatus;
    }) =>
      api.post<WorkItemDto>(
        `/app/work-item/${id}/change-status`,
        { target },
        { params: { target } },
      ),
    onMutate: async ({ id, target }) => {
      await queryClient.cancelQueries({
        queryKey: ['agile', 'work-items', projectId],
      });
      const snapshots = queryClient.getQueriesData<PagedResult<WorkItemDto>>({
        queryKey: ['agile', 'work-items', projectId],
      });
      queryClient.setQueriesData<PagedResult<WorkItemDto>>(
        { queryKey: ['agile', 'work-items', projectId] },
        (old) =>
          old
            ? {
                ...old,
                items: old.items.map((it) =>
                  it.id === id ? { ...it, status: target } : it,
                ),
              }
            : old,
      );
      return { snapshots };
    },
    onError: (error, _vars, context) => {
      context?.snapshots.forEach(([key, data]) => {
        queryClient.setQueryData(key, data);
      });
      const message =
        (error as { response?: { data?: { error?: { message?: string } } } })
          ?.response?.data?.error?.message ?? 'The card was moved back.';
      toastError('Could not move item', message);
    },
    onSuccess: () => {
      toastSuccess('Item moved');
    },
    onSettled: () => {
      queryClient.invalidateQueries({
        queryKey: agileKeys.velocity(projectId),
      });
      queryClient.invalidateQueries({
        queryKey: ['agile', 'work-items', projectId],
      });
    },
  });

  function handleDragStart(event: DragStartEvent) {
    setActiveId(String(event.active.id));
  }

  function handleDragEnd(event: DragEndEvent) {
    setActiveId(null);
    const { active, over } = event;
    if (!over) return;
    const target = (over.data.current as { status?: WorkItemStatus } | undefined)
      ?.status;
    const previous = (
      active.data.current as { status?: WorkItemStatus } | undefined
    )?.status;
    if (target == null || previous == null || target === previous) return;
    mutation.mutate({ id: String(active.id), target, previous });
  }

  if (query.isLoading) return <LoadingPanel label="Loading board…" />;
  if (query.isError)
    return <ErrorPanel error={query.error} onRetry={() => query.refetch()} />;

  if (!items || items.length === 0) {
    return (
      <EmptyState
        icon={LayoutGrid}
        title="No work items yet"
        description="Work items created for this project will appear across the board columns."
      />
    );
  }

  return (
    <DndContext
      sensors={sensors}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragCancel={() => setActiveId(null)}
    >
      <div className="flex gap-4 overflow-x-auto pb-4">
        {STATUS_COLUMNS.map((col) => (
          <Column
            key={col.status}
            status={col.status}
            label={col.label}
            items={grouped.get(col.status) ?? []}
            canDrop={canMove}
          />
        ))}
      </div>
      <DragOverlay>
        {activeItem ? (
          <div className="w-72 rotate-1">
            <WorkItemCard item={activeItem} />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
