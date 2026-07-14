import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  arrayMove,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ChevronDown, GripVertical, Inbox, Layers } from 'lucide-react';
import {
  Badge,
  Card,
  CardContent,
  Dropdown,
  DropdownItem,
  DropdownLabel,
  EmptyState,
} from '@/components/ui';
import { useApi } from '@/lib/useApi';
import { cn } from '@/lib/utils';
import { useAuth } from '@/features/auth';
import { useSprints, useWorkItems } from '../api';
import {
  PRIORITY_BADGE_VARIANT,
  PRIORITY_LABELS,
  POLICIES,
  TYPE_BADGE_VARIANT,
  priorityLabel,
  typeLabel,
} from '../constants';
import { ErrorPanel, LoadingPanel } from '../shared';
import { toastError, toastSuccess } from '../toast';
import {
  WorkItemPriority,
  WorkItemStatus,
  type CreateUpdateWorkItemDto,
  type PagedResult,
  type SprintDto,
  type WorkItemDto,
} from '../types';

interface BacklogViewProps {
  projectId: string;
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

const PRIORITY_OPTIONS = [
  WorkItemPriority.Critical,
  WorkItemPriority.Highest,
  WorkItemPriority.High,
  WorkItemPriority.Medium,
  WorkItemPriority.Low,
  WorkItemPriority.Lowest,
];

export function BacklogView({ projectId }: BacklogViewProps) {
  const api = useApi();
  const queryClient = useQueryClient();
  const { hasPermission } = useAuth();
  const canEdit = hasPermission(POLICIES.workItemEdit);
  // The backlog itself reads work items (a permission everyone has), but the
  // sprint picker needs the Sprints permission — gate it so it never 403s.
  const canViewSprints = hasPermission('DevTracker.Agile.Sprints');

  // The backlog is everything not yet pulled into a sprint (and not already done),
  // regardless of pipeline status — so freshly-created "Assigned" items show up and
  // can be scheduled, rather than only items manually moved to "Pending".
  const query = useWorkItems(projectId, {
    maxResultCount: 500,
    sorting: 'order',
  });
  const sprintsQuery = useSprints(projectId, { enabled: canViewSprints });

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
  );

  // Manual rank: order the backlog by its persisted `order` field so drag
  // reordering is meaningful and sticky.
  const items = useMemo(() => {
    const list = query.data?.items ?? [];
    return list
      .filter((i) => !i.sprintId && i.status !== WorkItemStatus.Done)
      .sort((a, b) => a.order - b.order);
  }, [query.data]);

  const sprints = sprintsQuery.data?.items ?? [];
  const sprintName = (id: string | null) =>
    sprints.find((s) => s.id === id)?.title ?? null;

  const totalPoints = items.reduce((sum, i) => sum + (i.storyPoints ?? 0), 0);

  const mutation = useMutation({
    mutationFn: ({
      item,
      patch,
    }: {
      item: WorkItemDto;
      patch: Partial<CreateUpdateWorkItemDto>;
      label: string;
    }) => api.put<WorkItemDto>(`/app/work-item/${item.id}`, toUpdateDto(item, patch)),
    onMutate: async ({ item, patch }) => {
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
                  it.id === item.id ? { ...it, ...patch } : it,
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
          ?.response?.data?.error?.message ?? 'Change reverted.';
      toastError('Update failed', message);
    },
    onSuccess: (_data, { label }) => toastSuccess(label),
    onSettled: () =>
      queryClient.invalidateQueries({
        queryKey: ['agile', 'work-items', projectId],
      }),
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
    onSuccess: () => toastSuccess('Backlog reordered'),
    onSettled: () =>
      queryClient.invalidateQueries({
        queryKey: ['agile', 'work-items', projectId],
      }),
  });

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = items.findIndex((i) => i.id === String(active.id));
    const newIndex = items.findIndex((i) => i.id === String(over.id));
    if (oldIndex < 0 || newIndex < 0) return;
    const reordered = arrayMove(items, oldIndex, newIndex);
    const updates = reordered
      .map((item, index) => ({ item, order: index }))
      .filter((u) => u.item.order !== u.order);
    if (updates.length > 0) reorderMutation.mutate(updates);
  }

  if (query.isLoading) return <LoadingPanel label="Loading backlog…" />;
  if (query.isError)
    return <ErrorPanel error={query.error} onRetry={() => query.refetch()} />;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <StatCard label="Unscheduled items" value={items.length} icon={Inbox} />
        <StatCard label="Total story points" value={totalPoints} icon={Layers} />
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={Inbox}
          title="Nothing to schedule"
          description="Work items that aren't in a sprint yet appear here, ready to be prioritised and pulled into a sprint. Everything is currently scheduled or done."
        />
      ) : (
        <Card>
          <CardContent className="p-0">
            <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
              <SortableContext
                items={items.map((i) => i.id)}
                strategy={verticalListSortingStrategy}
              >
                <ul className="divide-y divide-border">
                  {items.map((item) => (
                    <BacklogRow
                      key={item.id}
                      item={item}
                      sprints={sprints}
                      sprintName={sprintName}
                      canEdit={canEdit}
                      pending={mutation.isPending || reorderMutation.isPending}
                      onPickPriority={(priority) =>
                        mutation.mutate({
                          item,
                          patch: { priority },
                          label: 'Priority updated',
                        })
                      }
                      onPickSprint={(sprintId) =>
                        mutation.mutate({
                          item,
                          patch: { sprintId },
                          label: sprintId
                            ? 'Assigned to sprint'
                            : 'Removed from sprint',
                        })
                      }
                    />
                  ))}
                </ul>
              </SortableContext>
            </DndContext>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function BacklogRow({
  item,
  sprints,
  sprintName,
  canEdit,
  pending,
  onPickPriority,
  onPickSprint,
}: {
  item: WorkItemDto;
  sprints: SprintDto[];
  sprintName: (id: string | null) => string | null;
  canEdit: boolean;
  pending: boolean;
  onPickPriority: (p: WorkItemPriority) => void;
  onPickSprint: (id: string | null) => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.id, disabled: !canEdit });

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn(
        'flex flex-col gap-3 bg-surface p-4 sm:flex-row sm:items-center',
        isDragging && 'opacity-50',
      )}
    >
      {canEdit && (
        <div
          className="hidden cursor-grab touch-none text-muted-foreground/50 transition-colors hover:text-muted-foreground active:cursor-grabbing sm:block"
          aria-label="Drag to reorder"
          {...attributes}
          {...listeners}
        >
          <GripVertical className="h-4 w-4" />
        </div>
      )}
      <div className="min-w-0 flex-1">
        <Link
          to={`/work-items?workItemId=${item.id}`}
          className="block truncate text-sm font-medium text-foreground hover:text-primary hover:underline"
        >
          {item.title ?? 'Untitled'}
        </Link>
        <div className="mt-1 flex flex-wrap items-center gap-1.5">
          <Badge variant={TYPE_BADGE_VARIANT[item.type] ?? 'default'}>
            {typeLabel(item.type)}
          </Badge>
          {item.storyPoints != null && (
            <Badge variant="outline">{item.storyPoints} pts</Badge>
          )}
          {item.sprintId && (
            <Badge variant="primary">
              {sprintName(item.sprintId) ?? 'In sprint'}
            </Badge>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <PriorityPicker
          item={item}
          disabled={!canEdit || pending}
          onPick={onPickPriority}
        />
        <SprintPicker
          item={item}
          sprints={sprints}
          disabled={!canEdit || pending}
          currentName={sprintName(item.sprintId)}
          onPick={onPickSprint}
        />
      </div>
    </li>
  );
}

function StatCard({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string | number;
  icon: typeof Inbox;
}) {
  return (
    <Card>
      <CardContent className="flex items-center gap-3 p-4">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Icon className="h-5 w-5" />
        </div>
        <div>
          <p className="text-lg font-semibold text-foreground">{value}</p>
          <p className="text-xs text-muted-foreground">{label}</p>
        </div>
      </CardContent>
    </Card>
  );
}

function PriorityPicker({
  item,
  disabled,
  onPick,
}: {
  item: WorkItemDto;
  disabled: boolean;
  onPick: (p: WorkItemPriority) => void;
}) {
  return (
    <Dropdown
      trigger={({ toggle, open }) => (
        <button
          type="button"
          onClick={toggle}
          disabled={disabled}
          aria-expanded={open}
          className="inline-flex items-center gap-1 rounded-md border border-border px-2 py-1 text-xs font-medium text-foreground transition-colors hover:bg-surface-hover disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Badge variant={PRIORITY_BADGE_VARIANT[item.priority] ?? 'default'}>
            {priorityLabel(item.priority)}
          </Badge>
          {!disabled && <ChevronDown className="h-3 w-3 text-muted-foreground" />}
        </button>
      )}
    >
      {({ close }) => (
        <>
          <DropdownLabel>Set priority</DropdownLabel>
          {PRIORITY_OPTIONS.map((p) => (
            <DropdownItem
              key={p}
              onClick={() => {
                if (p !== item.priority) onPick(p);
                close();
              }}
            >
              <Badge variant={PRIORITY_BADGE_VARIANT[p]}>
                {PRIORITY_LABELS[p]}
              </Badge>
            </DropdownItem>
          ))}
        </>
      )}
    </Dropdown>
  );
}

function SprintPicker({
  item,
  sprints,
  disabled,
  currentName,
  onPick,
}: {
  item: WorkItemDto;
  sprints: SprintDto[];
  disabled: boolean;
  currentName: string | null;
  onPick: (sprintId: string | null) => void;
}) {
  return (
    <Dropdown
      trigger={({ toggle, open }) => (
        <button
          type="button"
          onClick={toggle}
          disabled={disabled}
          aria-expanded={open}
          className="inline-flex min-w-[9rem] items-center justify-between gap-1 rounded-md border border-border px-2.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-surface-hover disabled:cursor-not-allowed disabled:opacity-50"
        >
          <span className="truncate">
            {currentName ?? (item.sprintId ? 'In sprint' : 'No sprint')}
          </span>
          {!disabled && (
            <ChevronDown className="h-3 w-3 shrink-0 text-muted-foreground" />
          )}
        </button>
      )}
    >
      {({ close }) => (
        <div className="max-h-72 overflow-y-auto">
          <DropdownLabel>Assign to sprint</DropdownLabel>
          <DropdownItem
            onClick={() => {
              if (item.sprintId) onPick(null);
              close();
            }}
          >
            No sprint
          </DropdownItem>
          {sprints.length === 0 && (
            <p className="px-3 py-2 text-xs text-muted-foreground">
              No sprints yet.
            </p>
          )}
          {sprints.map((s) => (
            <DropdownItem
              key={s.id}
              onClick={() => {
                if (s.id !== item.sprintId) onPick(s.id);
                close();
              }}
            >
              <span className="truncate">{s.title ?? 'Untitled sprint'}</span>
            </DropdownItem>
          ))}
        </div>
      )}
    </Dropdown>
  );
}
