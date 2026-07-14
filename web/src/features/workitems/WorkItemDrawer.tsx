import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useForm } from 'react-hook-form';
import ReactMarkdown from 'react-markdown';
import { ArrowLeft, Eye, EyeOff, Pencil, Save, Trash2, X } from 'lucide-react';
import { Avatar, Badge, Button, Spinner } from '@/components/ui';
import { Field, Select, Textarea } from '@/features/hierarchy/form-controls';
import { UserPicker } from '@/features/common';
import { useUsers, useUserMap } from '@/features/hierarchy/useUsers';
import { userDisplayName } from '@/features/hierarchy/types';
import { useSprints } from '@/features/agile/api';
import { useAuth } from '@/features/auth/auth-context';
import { cn } from '@/lib/utils';
import {
  useAddWatcher,
  useAssignWorkItem,
  useChangeStatus,
  useDeleteWatcher,
  useDeleteWorkItem,
  useSaveWorkItem,
  useWatchers,
  useWorkItem,
  useWorkItemLabels,
} from './hooks';
import {
  MOVE_POLICY_BY_STATUS,
  PRIORITY_LABELS,
  PRIORITY_OPTIONS,
  PRIORITY_VARIANTS,
  SEVERITY_LABELS,
  SEVERITY_OPTIONS,
  STATUS_LABELS,
  STATUS_OPTIONS,
  STATUS_VARIANTS,
  TYPE_LABELS,
  TYPE_OPTIONS,
  TYPE_VARIANTS,
  WORKITEM_MOVE_POLICY,
} from './constants';
import { CompletionIndicators } from './CompletionIndicators';
import { WorkItemWorkflow } from './WorkItemWorkflow';
import { ReferenceLinksPanel } from '@/features/references';
import { CommitsPanel } from '@/features/git';
import {
  ActivityTab,
  AttachmentsTab,
  ChecklistsTab,
  CommentsTab,
  LabelChip,
  LabelsTab,
  RelationshipsTab,
  TimeLogsTab,
  WatchersTab,
} from './WorkItemCollab';
import {
  WorkItemPriority,
  WorkItemSeverity,
  WorkItemStatus,
  WorkItemType,
  type CreateUpdateWorkItemDto,
  type WorkItemDto,
} from './types';

const TABS = [
  'Comments',
  'Relationships',
  'Labels',
  'Watchers',
  'Checklists',
  'Attachments',
  'References',
  'Commits',
  'Time',
  'Activity',
] as const;
type Tab = (typeof TABS)[number];

interface DetailForm {
  title: string;
  description: string;
  acceptanceCriteria: string;
  type: WorkItemType;
  priority: WorkItemPriority;
  severity: WorkItemSeverity;
  storyPoints: string;
  originalEstimateMinutes: string;
  remainingEstimateMinutes: string;
  dueDate: string;
}

function toDateInput(iso: string | null): string {
  return iso ? iso.slice(0, 10) : '';
}
function numOrNull(v: string): number | null {
  const n = Number(v);
  return v === '' || Number.isNaN(n) ? null : n;
}

export function WorkItemDrawer({
  workItemId,
  open,
  onClose,
}: {
  workItemId: string | null;
  open: boolean;
  onClose: () => void;
}) {
  const { hasPermission, user } = useAuth();
  const canUpdate = hasPermission('DevTracker.Hierarchy.WorkItems.Update');
  const canDelete = hasPermission('DevTracker.Hierarchy.WorkItems.Delete');
  const canWatch = hasPermission('DevTracker.Collaboration.Watchers.Manage');
  const canViewSprints = hasPermission('DevTracker.Agile.Sprints');

  // Per-target status gating — mirrors the Kanban board's MOVE_POLICY map so the
  // dropdown only offers transitions the user is actually permitted to make.
  const canMoveToStatus = (target: WorkItemStatus): boolean =>
    hasPermission(MOVE_POLICY_BY_STATUS[target] ?? WORKITEM_MOVE_POLICY);

  // Internal navigation stack for drill-down (parent/child/linked items).
  const [stack, setStack] = useState<string[]>([]);
  const currentId = stack.length ? stack[stack.length - 1] : workItemId;

  const { data: item, isLoading } = useWorkItem(open ? currentId ?? undefined : undefined);
  const { data: users = [] } = useUsers();
  const userMap = useUserMap();
  const save = useSaveWorkItem();
  const changeStatus = useChangeStatus();
  const assign = useAssignWorkItem();
  const del = useDeleteWorkItem();
  const sprintsQuery = useSprints(
    open ? item?.projectId ?? null : null,
    { enabled: canViewSprints },
  );

  const labels = useWorkItemLabels(open ? currentId ?? undefined : undefined);
  const watchers = useWatchers(open ? currentId ?? undefined : undefined);
  const addWatcher = useAddWatcher(currentId ?? '');
  const delWatcher = useDeleteWatcher(currentId ?? '');
  const myWatch = (watchers.data?.items ?? []).find((w) => w.userId === user?.id);

  const [tab, setTab] = useState<Tab>('Comments');
  const [previewDesc, setPreviewDesc] = useState(false);
  const [previewAc, setPreviewAc] = useState(false);

  const { register, handleSubmit, reset, watch } = useForm<DetailForm>();

  useEffect(() => {
    if (item) {
      reset({
        title: item.title ?? '',
        description: item.description ?? '',
        acceptanceCriteria: item.acceptanceCriteria ?? '',
        type: item.type,
        priority: item.priority,
        severity: item.severity,
        storyPoints: item.storyPoints?.toString() ?? '',
        originalEstimateMinutes: item.originalEstimateMinutes?.toString() ?? '',
        remainingEstimateMinutes: item.remainingEstimateMinutes?.toString() ?? '',
        dueDate: toDateInput(item.dueDate),
      });
      setPreviewDesc(false);
      setPreviewAc(false);
    }
  }, [item, reset]);

  useEffect(() => {
    if (open) {
      setTab('Comments');
      setStack([]);
    }
  }, [open, workItemId]);

  function openItem(id: string) {
    setStack((s) => [...s, id]);
    setTab('Comments');
  }
  function goBack() {
    setStack((s) => s.slice(0, -1));
    setTab('Comments');
  }

  function onSaveDetails(values: DetailForm) {
    if (!item) return;
    save.mutate({
      id: item.id,
      dto: buildDto(item, {
        title: values.title,
        description: values.description || null,
        acceptanceCriteria: values.acceptanceCriteria || null,
        type: Number(values.type),
        priority: Number(values.priority),
        severity: Number(values.severity),
        storyPoints: numOrNull(values.storyPoints),
        originalEstimateMinutes: numOrNull(values.originalEstimateMinutes),
        remainingEstimateMinutes: numOrNull(values.remainingEstimateMinutes),
        dueDate: values.dueDate ? new Date(values.dueDate).toISOString() : null,
      }),
    });
  }

  function onDelete() {
    if (item && window.confirm(`Delete "${item.title}"?`)) {
      del.mutate(item.id, {
        onSuccess: () => (stack.length ? goBack() : onClose()),
      });
    }
  }

  function toggleWatch() {
    if (!user?.id) return;
    if (myWatch) delWatcher.mutate(myWatch.id);
    else addWatcher.mutate(user.id);
  }

  if (!open) return null;

  const assignedLabels = labels.data?.items ?? [];
  const reporter = item?.creatorId ? userMap.get(item.creatorId) : undefined;

  return createPortal(
    <div className="fixed inset-0 z-[100]">
      <div
        className="absolute inset-0 animate-fade-in bg-black/50 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Work item details"
        className="absolute right-0 top-0 flex h-full w-full max-w-2xl flex-col border-l border-border bg-surface shadow-2xl"
        style={{ animation: 'slideInRight 0.2s ease-out' }}
      >
        {isLoading || !item ? (
          <div className="flex flex-1 items-center justify-center">
            {isLoading ? (
              <Spinner className="h-6 w-6 text-primary" />
            ) : (
              <p className="text-sm text-muted-foreground">Work item not found.</p>
            )}
          </div>
        ) : (
          <>
            {/* Header */}
            <div className="border-b border-border p-4">
              <div className="flex items-start justify-between">
                <div className="flex flex-wrap items-center gap-2">
                  {stack.length > 0 && (
                    <button
                      onClick={goBack}
                      className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-xs text-muted-foreground hover:bg-surface-hover hover:text-foreground"
                      aria-label="Back to previous work item"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" /> Back
                    </button>
                  )}
                  <Badge variant={TYPE_VARIANTS[item.type]}>{TYPE_LABELS[item.type]}</Badge>
                  <Badge variant={STATUS_VARIANTS[item.status]}>
                    {STATUS_LABELS[item.status]}
                  </Badge>
                  <Badge variant={PRIORITY_VARIANTS[item.priority]}>
                    {PRIORITY_LABELS[item.priority]}
                  </Badge>
                  <CompletionIndicators item={item} showClientVisible />
                </div>
                <div className="flex items-center gap-1">
                  {canWatch && (
                    <button
                      onClick={toggleWatch}
                      disabled={addWatcher.isPending || delWatcher.isPending || !user?.id}
                      className={cn(
                        'inline-flex items-center gap-1 rounded-md px-2 py-1.5 text-xs font-medium',
                        myWatch
                          ? 'bg-primary/10 text-primary'
                          : 'text-muted-foreground hover:bg-surface-hover hover:text-foreground',
                      )}
                      aria-label={myWatch ? 'Unwatch' : 'Watch'}
                    >
                      {myWatch ? (
                        <>
                          <EyeOff className="h-4 w-4" /> Watching
                        </>
                      ) : (
                        <>
                          <Eye className="h-4 w-4" /> Watch
                        </>
                      )}
                    </button>
                  )}
                  {canDelete && (
                    <button
                      onClick={onDelete}
                      className="rounded-md p-1.5 text-muted-foreground hover:bg-surface-hover hover:text-danger"
                      aria-label="Delete work item"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                  <button
                    onClick={onClose}
                    className="rounded-md p-1.5 text-muted-foreground hover:bg-surface-hover hover:text-foreground"
                    aria-label="Close"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
              </div>
              {assignedLabels.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {assignedLabels.map((l) => (
                    <LabelChip key={l.id} label={l} />
                  ))}
                </div>
              )}
            </div>

            <div className="flex-1 overflow-y-auto">
              {/* Two-sided completion + QA/PO workflow, estimate negotiation,
                  and QA feedback — surfaced prominently above the editable form. */}
              <WorkItemWorkflow item={item} />

              {/* Editable details */}
              <form
                onSubmit={handleSubmit(onSaveDetails)}
                className="space-y-4 border-b border-border p-4"
              >
                <input
                  className="w-full bg-transparent text-lg font-semibold text-foreground outline-none placeholder:text-muted-foreground disabled:opacity-70"
                  disabled={!canUpdate}
                  placeholder="Work item title"
                  {...register('title', { required: true })}
                />

                {/* Status + assignee quick controls */}
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Status" htmlFor="wi-status">
                    <Select
                      id="wi-status"
                      value={item.status}
                      disabled={!canUpdate || changeStatus.isPending}
                      onChange={(e) =>
                        changeStatus.mutate({
                          id: item.id,
                          target: Number(e.target.value) as WorkItemStatus,
                        })
                      }
                    >
                      {/* Offer the current status, adjacent steps, and the bug
                          bounce (InQa→InDevelopment) — but only targets the user
                          is permitted to move to (per MOVE_POLICY_BY_STATUS). */}
                      {STATUS_OPTIONS.filter(
                        (s) =>
                          s === item.status ||
                          ((s === WorkItemStatus.InDevelopment ||
                            Math.abs(s - item.status) === 1) &&
                            canMoveToStatus(s)),
                      ).map((s) => (
                        <option key={s} value={s}>
                          {STATUS_LABELS[s]}
                        </option>
                      ))}
                    </Select>
                  </Field>
                  <Field label="Assignee" htmlFor="wi-assignee">
                    <UserPicker
                      value={item.assigneeId}
                      disabled={!canUpdate || assign.isPending}
                      onChange={(id) => id && assign.mutate({ id: item.id, assigneeId: id })}
                      allowClear={false}
                      placeholder="Unassigned"
                    />
                  </Field>
                </div>

                {/* Sprint assignment — pull this item into (or out of) a sprint without
                    leaving the drawer. */}
                {canViewSprints && (
                  <Field label="Sprint" htmlFor="wi-sprint">
                    <Select
                      id="wi-sprint"
                      value={item.sprintId ?? ''}
                      disabled={!canUpdate || save.isPending}
                      onChange={(e) =>
                        save.mutate({
                          id: item.id,
                          dto: buildDto(item, { sprintId: e.target.value || null }),
                        })
                      }
                    >
                      <option value="">No sprint</option>
                      {(sprintsQuery.data?.items ?? []).map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.title ?? 'Untitled sprint'}
                        </option>
                      ))}
                    </Select>
                  </Field>
                )}

                {/* Description with markdown preview */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-medium text-foreground">Description</label>
                    <button
                      type="button"
                      onClick={() => setPreviewDesc((p) => !p)}
                      className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
                    >
                      {previewDesc ? (
                        <>
                          <Pencil className="h-3 w-3" /> Edit
                        </>
                      ) : (
                        <>
                          <Eye className="h-3 w-3" /> Preview
                        </>
                      )}
                    </button>
                  </div>
                  {previewDesc ? (
                    <div className="prose-sm min-h-[80px] rounded-md border border-border bg-input px-3 py-2 text-sm text-foreground">
                      {watch('description') ? (
                        <ReactMarkdown>{watch('description')}</ReactMarkdown>
                      ) : (
                        <span className="text-muted-foreground">Nothing to preview.</span>
                      )}
                    </div>
                  ) : (
                    <Textarea
                      rows={4}
                      disabled={!canUpdate}
                      placeholder="Supports Markdown…"
                      {...register('description')}
                    />
                  )}
                </div>

                {/* Acceptance criteria with markdown preview */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-medium text-foreground">
                      Acceptance Criteria
                    </label>
                    <button
                      type="button"
                      onClick={() => setPreviewAc((p) => !p)}
                      className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
                    >
                      {previewAc ? (
                        <>
                          <Pencil className="h-3 w-3" /> Edit
                        </>
                      ) : (
                        <>
                          <Eye className="h-3 w-3" /> Preview
                        </>
                      )}
                    </button>
                  </div>
                  {previewAc ? (
                    <div className="prose-sm min-h-[80px] rounded-md border border-border bg-input px-3 py-2 text-sm text-foreground">
                      {watch('acceptanceCriteria') ? (
                        <ReactMarkdown>{watch('acceptanceCriteria')}</ReactMarkdown>
                      ) : (
                        <span className="text-muted-foreground">Nothing to preview.</span>
                      )}
                    </div>
                  ) : (
                    <Textarea
                      rows={4}
                      disabled={!canUpdate}
                      placeholder="Given / When / Then… (Markdown)"
                      {...register('acceptanceCriteria')}
                    />
                  )}
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <Field label="Type" htmlFor="wi-type">
                    <Select id="wi-type" disabled={!canUpdate} {...register('type')}>
                      {TYPE_OPTIONS.map((t) => (
                        <option key={t} value={t}>
                          {TYPE_LABELS[t]}
                        </option>
                      ))}
                    </Select>
                  </Field>
                  <Field label="Priority" htmlFor="wi-priority">
                    <Select id="wi-priority" disabled={!canUpdate} {...register('priority')}>
                      {PRIORITY_OPTIONS.map((p) => (
                        <option key={p} value={p}>
                          {PRIORITY_LABELS[p]}
                        </option>
                      ))}
                    </Select>
                  </Field>
                  <Field label="Severity" htmlFor="wi-severity">
                    <Select id="wi-severity" disabled={!canUpdate} {...register('severity')}>
                      {SEVERITY_OPTIONS.map((s) => (
                        <option key={s} value={s}>
                          {SEVERITY_LABELS[s]}
                        </option>
                      ))}
                    </Select>
                  </Field>
                </div>

                <p className="text-xs font-medium text-muted-foreground">
                  Actual tracking (separate from the proposed / agreed estimate above)
                </p>
                <div className="grid grid-cols-4 gap-3">
                  <Field label="Points" htmlFor="wi-points">
                    <input
                      id="wi-points"
                      type="number"
                      step="0.5"
                      disabled={!canUpdate}
                      className="h-10 w-full rounded-md border border-border bg-input px-3 text-sm text-foreground disabled:opacity-50"
                      {...register('storyPoints')}
                    />
                  </Field>
                  <Field label="Orig est (min)" htmlFor="wi-est">
                    <input
                      id="wi-est"
                      type="number"
                      disabled={!canUpdate}
                      className="h-10 w-full rounded-md border border-border bg-input px-3 text-sm text-foreground disabled:opacity-50"
                      {...register('originalEstimateMinutes')}
                    />
                  </Field>
                  <Field label="Remaining (min)" htmlFor="wi-rem">
                    <input
                      id="wi-rem"
                      type="number"
                      disabled={!canUpdate}
                      className="h-10 w-full rounded-md border border-border bg-input px-3 text-sm text-foreground disabled:opacity-50"
                      {...register('remainingEstimateMinutes')}
                    />
                  </Field>
                  <Field label="Due" htmlFor="wi-due">
                    <input
                      id="wi-due"
                      type="date"
                      disabled={!canUpdate}
                      className="h-10 w-full rounded-md border border-border bg-input px-3 text-sm text-foreground disabled:opacity-50"
                      {...register('dueDate')}
                    />
                  </Field>
                </div>

                <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
                  {item.assigneeId && (
                    <div className="flex items-center gap-2">
                      <Avatar
                        size="sm"
                        name={userDisplayName(users.find((u) => u.id === item.assigneeId))}
                      />
                      Assigned to{' '}
                      {userDisplayName(users.find((u) => u.id === item.assigneeId))}
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <Avatar size="sm" name={userDisplayName(reporter)} />
                    Reported by {userDisplayName(reporter)}
                  </div>
                  {item.lastPushedAt && (
                    <div className="flex items-center gap-1.5">
                      <span className="font-medium text-foreground">Last pushed:</span>
                      {new Date(item.lastPushedAt).toLocaleString()}
                    </div>
                  )}
                </div>

                {canUpdate && (
                  <div className="flex justify-end">
                    <Button type="submit" isLoading={save.isPending}>
                      <Save className="h-4 w-4" /> Save details
                    </Button>
                  </div>
                )}
              </form>

              {/* Collaboration tabs */}
              <div className="p-4">
                <div className="mb-4 flex gap-1 overflow-x-auto border-b border-border">
                  {TABS.map((t) => (
                    <button
                      key={t}
                      onClick={() => setTab(t)}
                      className={cn(
                        '-mb-px whitespace-nowrap border-b-2 px-3 py-2 text-sm font-medium transition-colors',
                        tab === t
                          ? 'border-primary text-primary'
                          : 'border-transparent text-muted-foreground hover:text-foreground',
                      )}
                    >
                      {t}
                    </button>
                  ))}
                </div>

                {tab === 'Comments' && <CommentsTab workItemId={item.id} />}
                {tab === 'Relationships' && (
                  <RelationshipsTab workItem={item} onOpenItem={openItem} />
                )}
                {tab === 'Labels' && <LabelsTab workItem={item} />}
                {tab === 'Watchers' && <WatchersTab workItemId={item.id} />}
                {tab === 'Checklists' && <ChecklistsTab workItemId={item.id} />}
                {tab === 'Attachments' && <AttachmentsTab workItemId={item.id} />}
                {tab === 'References' && (
                  <ReferenceLinksPanel entityType="WorkItem" entityId={item.id} />
                )}
                {tab === 'Commits' && <CommitsPanel workItemId={item.id} />}
                {tab === 'Time' && <TimeLogsTab workItemId={item.id} />}
                {tab === 'Activity' && <ActivityTab workItemId={item.id} />}
              </div>
            </div>
          </>
        )}
      </div>
      <style>{`@keyframes slideInRight{from{transform:translateX(100%)}to{transform:translateX(0)}}`}</style>
    </div>,
    document.body,
  );
}

/** Merge editable field changes back into a full CreateUpdate DTO. */
function buildDto(
  item: WorkItemDto,
  patch: Partial<CreateUpdateWorkItemDto>,
): CreateUpdateWorkItemDto {
  return {
    projectId: item.projectId,
    moduleId: item.moduleId,
    parentWorkItemId: item.parentWorkItemId,
    title: item.title ?? '',
    description: item.description,
    acceptanceCriteria: item.acceptanceCriteria,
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
    // Preserve sprint/release/milestone links — omitting them from the PUT would null them out.
    sprintId: item.sprintId,
    releaseId: item.releaseId,
    milestoneId: item.milestoneId,
    order: item.order,
    externalCode: item.externalCode,
    ...patch,
  };
}
