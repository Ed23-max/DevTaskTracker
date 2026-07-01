import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  arrayMove,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AlertTriangle, LayoutGrid, Settings2 } from 'lucide-react';
import { Badge, Button, EmptyState } from '@/components/ui';
import { useApi } from '@/lib/useApi';
import { cn } from '@/lib/utils';
import { useAuth } from '@/features/auth';
import { useSprintScope } from '@/features/delivery';
import { agileKeys, useBoards, useWorkItems } from '../api';
import { MOVE_POLICY_BY_STATUS, POLICIES, STATUS_COLUMNS } from '../constants';
import { ErrorPanel, LoadingPanel } from '../shared';
import { toastError, toastSuccess } from '../toast';
import {
  type BoardDto,
  type CreateUpdateWorkItemDto,
  type PagedResult,
  type WorkItemDto,
  WorkItemStatus,
} from '../types';
import { WorkItemCard } from './WorkItemCard';
import { BoardConfigModal } from './BoardConfigModal';

interface KanbanBoardProps {
  projectId: string;
}

interface BoardColumn {
  key: string;
  status: WorkItemStatus;
  label: string;
  wipLimit: number;
}

function toUpdateDto(
  item: WorkItemDto,
  patch: Partial<CreateUpdateWorkItemDto>,
): CreateUpdateWorkItemDto {
  return {
    projectId: item.projectId,
    moduleId: item.moduleId,
    parentWorkItemId: item.parentWorkItemId,
    title: item.title ?? 'Untitled',
    description: item.description,
    ownerId: item.ownerId,
    type: item.type,
    status: item.status,
    priority: item.priority,
    severity: item.severity,
    storyPoints: item.storyPoints,
    originalEstimateMinutes: item.originalEstimateMinutes,
    remainingEstimateMinutes: item.remainingEstimateMinutes,
    timeSpentMinutes: item.timeSpentMinutes,
    startDate: item.startDate,
    dueDate: item.dueDate,
    assigneeId: item.assigneeId,
    sprintId: item.sprintId,
    releaseId: item.releaseId,
    milestoneId: item.milestoneId,
    order: item.order,
    externalCode: item.externalCode,
    ...patch,
  };
}

function SortableCard({
  item,
  disabled,
  onOpen,
}: {
  item: WorkItemDto;
  disabled: boolean;
  onOpen: (id: string) => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.id, data: { status: item.status }, disabled });

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
    >
      <WorkItemCard
        item={item}
        dragging={isDragging}
        withHandle={!disabled}
        handleProps={disabled ? undefined : { ...attributes, ...listeners }}
        onOpen={() => onOpen(item.id)}
      />
    </div>
  );
}

function Column({
  column,
  items,
  canDrop,
  overLimit,
  onOpen,
}: {
  column: BoardColumn;
  items: WorkItemDto[];
  canDrop: boolean;
  overLimit: boolean;
  onOpen: (id: string) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({
    id: `col-${column.status}`,
    data: { status: column.status },
    disabled: !canDrop,
  });

  return (
    <div className="flex w-72 shrink-0 flex-col">
      <div className="mb-2 flex items-center justify-between px-1">
        <h3 className="text-sm font-semibold text-foreground">
          {column.label}
        </h3>
        <span
          className={cn(
            'inline-flex h-5 min-w-[1.25rem] items-center justify-center rounded-full px-1.5 text-xs font-medium',
            overLimit
              ? 'bg-danger/15 text-danger'
              : 'bg-muted text-muted-foreground',
          )}
          title={
            column.wipLimit > 0
              ? `${items.length} of ${column.wipLimit} (WIP limit)`
              : `${items.length} items`
          }
        >
          {column.wipLimit > 0
            ? `${items.length}/${column.wipLimit}`
            : items.length}
        </span>
      </div>
      <div
        ref={setNodeRef}
        className={cn(
          'flex min-h-[8rem] flex-1 flex-col gap-2 rounded-lg border border-dashed border-transparent bg-muted/40 p-2 transition-colors',
          isOver && canDrop && 'border-primary/60 bg-primary/5',
          overLimit && 'border-danger/40 bg-danger/5',
          !canDrop && 'opacity-80',
        )}
      >
        {overLimit && (
          <p className="flex items-center gap-1 px-1 text-xs font-medium text-danger">
            <AlertTriangle className="h-3.5 w-3.5" /> Over WIP limit
          </p>
        )}
        <SortableContext
          items={items.map((i) => i.id)}
          strategy={verticalListSortingStrategy}
        >
          {items.length === 0 ? (
            <p className="px-2 py-6 text-center text-xs text-muted-foreground">
              No items
            </p>
          ) : (
            items.map((item) => (
              <SortableCard
                key={item.id}
                item={item}
                disabled={!canDrop}
                onOpen={onOpen}
              />
            ))
          )}
        </SortableContext>
      </div>
    </div>
  );
}

export function KanbanBoard({ projectId }: KanbanBoardProps) {
  const api = useApi();
  const navigate = useNavigate();
  const openItem = (id: string) => navigate(`/work-items?workItemId=${id}`);
  const queryClient = useQueryClient();
  const { hasPermission } = useAuth();
  const canViewBoard = hasPermission('DevTracker.Agile.Boards');
  const canManageBoard = hasPermission(POLICIES.boardManage);
  const canMove = hasPermission(POLICIES.workItemMove);

  const boardsQuery = useBoards(projectId, { enabled: canViewBoard });
  const board: BoardDto | null = boardsQuery.data?.items?.[0] ?? null;

  // Scope the board to the current sprint (defaults to the active sprint).
  const sprintScope = useSprintScope(projectId);

  const query = useWorkItems(projectId, {
    maxResultCount: 500,
    sprintId: sprintScope.sprintId,
    enabled: canViewBoard,
  });
  const items = query.data?.items;

  const [activeId, setActiveId] = useState<string | null>(null);
  const [configOpen, setConfigOpen] = useState(false);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
  );

  const columns: BoardColumn[] = useMemo(() => {
    if (board && board.columns && board.columns.length > 0) {
      return [...board.columns]
        .sort((a, b) => a.order - b.order)
        .map((c) => ({
          key: c.id,
          status: c.mappedStatus,
          label: c.name ?? `Status ${c.mappedStatus}`,
          wipLimit: c.wipLimit ?? 0,
        }));
    }
    return STATUS_COLUMNS.map((c) => ({
      key: `status-${c.status}`,
      status: c.status,
      label: c.label,
      wipLimit: 0,
    }));
  }, [board]);

  const grouped = useMemo(() => {
    const map = new Map<WorkItemStatus, WorkItemDto[]>();
    for (const col of columns) if (!map.has(col.status)) map.set(col.status, []);
    for (const item of items ?? []) {
      const bucket = map.get(item.status);
      if (bucket) bucket.push(item);
      else map.set(item.status, [item]);
    }
    for (const bucket of map.values()) bucket.sort((a, b) => a.order - b.order);
    return map;
  }, [items, columns]);

  const canMoveToStatus = (target: WorkItemStatus): boolean => {
    const specific = MOVE_POLICY_BY_STATUS[target];
    return specific ? hasPermission(specific) : canMove;
  };

  const activeItem = items?.find((i) => i.id === activeId) ?? null;

  const statusMutation = useMutation({
    mutationFn: ({ id, target }: { id: string; target: WorkItemStatus }) =>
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
      context?.snapshots.forEach(([key, data]) =>
        queryClient.setQueryData(key, data),
      );
      const message =
        (error as { response?: { data?: { error?: { message?: string } } } })
          ?.response?.data?.error?.message ?? 'The card was moved back.';
      toastError('Could not move item', message);
    },
    onSuccess: () => toastSuccess('Item moved'),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: agileKeys.velocity(projectId) });
      queryClient.invalidateQueries({
        queryKey: ['agile', 'work-items', projectId],
      });
    },
  });

  const reorderMutation = useMutation({
    mutationFn: (updates: { item: WorkItemDto; order: number }[]) =>
      Promise.all(
        updates.map((u) =>
          api.put<WorkItemDto>(
            `/app/work-item/${u.item.id}`,
            toUpdateDto(u.item, { order: u.order }),
          ),
        ),
      ),
    onMutate: async (updates) => {
      await queryClient.cancelQueries({
        queryKey: ['agile', 'work-items', projectId],
      });
      const snapshots = queryClient.getQueriesData<PagedResult<WorkItemDto>>({
        queryKey: ['agile', 'work-items', projectId],
      });
      const orderById = new Map(updates.map((u) => [u.item.id, u.order]));
      queryClient.setQueriesData<PagedResult<WorkItemDto>>(
        { queryKey: ['agile', 'work-items', projectId] },
        (old) =>
          old
            ? {
                ...old,
                items: old.items.map((it) =>
                  orderById.has(it.id)
                    ? { ...it, order: orderById.get(it.id)! }
                    : it,
                ),
              }
            : old,
      );
      return { snapshots };
    },
    onError: (_error, _vars, context) => {
      context?.snapshots.forEach(([key, data]) =>
        queryClient.setQueryData(key, data),
      );
      toastError('Could not reorder', 'The order was reverted.');
    },
    onSuccess: () => toastSuccess('Order updated'),
    onSettled: () =>
      queryClient.invalidateQueries({
        queryKey: ['agile', 'work-items', projectId],
      }),
  });

  function handleDragStart(event: DragStartEvent) {
    setActiveId(String(event.active.id));
  }

  function handleDragEnd(event: DragEndEvent) {
    setActiveId(null);
    const { active, over } = event;
    if (!over) return;

    const activeCard = (items ?? []).find((i) => i.id === String(active.id));
    if (!activeCard) return;

    // Resolve the target status from the droppable column or the card hovered.
    const overId = String(over.id);
    let targetStatus: WorkItemStatus | undefined;
    if (overId.startsWith('col-')) {
      targetStatus = (over.data.current as { status?: WorkItemStatus })?.status;
    } else {
      targetStatus = (items ?? []).find((i) => i.id === overId)?.status;
    }
    if (targetStatus == null) return;

    // Cross-column move → status change (with permission + WIP guards).
    if (targetStatus !== activeCard.status) {
      if (!canMoveToStatus(targetStatus)) {
        toastError(
          'Move not allowed',
          'You do not have permission to move items to this column.',
        );
        return;
      }
      const targetCol = columns.find((c) => c.status === targetStatus);
      const count = (grouped.get(targetStatus) ?? []).length;
      if (targetCol && targetCol.wipLimit > 0 && count >= targetCol.wipLimit) {
        toastError(
          'Column at WIP limit',
          `“${targetCol.label}” already holds its maximum of ${targetCol.wipLimit} item(s).`,
        );
        return;
      }
      statusMutation.mutate({ id: activeCard.id, target: targetStatus });
      return;
    }

    // Same column → reorder and persist `order`.
    const colItems = grouped.get(targetStatus) ?? [];
    const oldIndex = colItems.findIndex((i) => i.id === activeCard.id);
    const overIndex = overId.startsWith('col-')
      ? colItems.length - 1
      : colItems.findIndex((i) => i.id === overId);
    if (oldIndex < 0 || overIndex < 0 || oldIndex === overIndex) return;

    const reordered = arrayMove(colItems, oldIndex, overIndex);
    const updates = reordered
      .map((item, index) => ({ item, order: index }))
      .filter((u) => u.item.order !== u.order);
    if (updates.length > 0) reorderMutation.mutate(updates);
  }

  if (!canViewBoard)
    return (
      <EmptyState
        icon={LayoutGrid}
        title="No access to the board"
        description="You don't have permission to view the board for this project."
      />
    );
  if (query.isLoading || boardsQuery.isLoading)
    return <LoadingPanel label="Loading board…" />;
  if (query.isError)
    return <ErrorPanel error={query.error} onRetry={() => query.refetch()} />;

  const header = (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
      <div className="flex items-center gap-3">
        {sprintScope.control}
        <p className="text-sm text-muted-foreground">
          {board
            ? `Board: ${board.title ?? 'Untitled'}`
            : 'Using the default status columns.'}
        </p>
      </div>
      {canManageBoard && (
        <Button variant="outline" size="sm" onClick={() => setConfigOpen(true)}>
          <Settings2 className="h-4 w-4" /> Configure board
        </Button>
      )}
    </div>
  );

  const configModal = (
    <BoardConfigModal
      open={configOpen}
      onClose={() => setConfigOpen(false)}
      projectId={projectId}
      editing={board}
    />
  );

  if (!items || items.length === 0) {
    return (
      <div>
        {header}
        <EmptyState
          icon={LayoutGrid}
          title="No work items yet"
          description="Work items created for this project will appear across the board columns."
        />
        {configModal}
      </div>
    );
  }

  return (
    <div>
      {header}
      <DndContext
        sensors={sensors}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onDragCancel={() => setActiveId(null)}
      >
        <div className="flex gap-4 overflow-x-auto pb-4">
          {columns.map((col) => {
            const colItems = grouped.get(col.status) ?? [];
            return (
              <Column
                key={col.key}
                column={col}
                items={colItems}
                canDrop={canMoveToStatus(col.status)}
                overLimit={col.wipLimit > 0 && colItems.length > col.wipLimit}
                onOpen={openItem}
              />
            );
          })}
        </div>
        <DragOverlay>
          {activeItem ? (
            <div className="w-72 rotate-1">
              <WorkItemCard item={activeItem} />
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>
      {board && board.columns && board.columns.length > 0 && (
        <p className="mt-2 text-xs text-muted-foreground">
          Showing {columns.length} configured column(s).
          {' '}
          <Badge variant="outline">WIP enforced</Badge>
        </p>
      )}
      {configModal}
    </div>
  );
}
