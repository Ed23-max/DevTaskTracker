import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useForm } from 'react-hook-form';
import ReactMarkdown from 'react-markdown';
import { Eye, Pencil, Save, Trash2, X } from 'lucide-react';
import { Avatar, Badge, Button, Spinner } from '@/components/ui';
import { Field, Select, Textarea } from '@/features/hierarchy/form-controls';
import { useUsers } from '@/features/hierarchy/useUsers';
import { userDisplayName } from '@/features/hierarchy/types';
import { useAuth } from '@/features/auth/auth-context';
import { cn } from '@/lib/utils';
import {
  useAssignWorkItem,
  useChangeStatus,
  useDeleteWorkItem,
  useSaveWorkItem,
  useWorkItem,
} from './hooks';
import {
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
} from './constants';
import {
  ActivityTab,
  AttachmentsTab,
  ChecklistsTab,
  CommentsTab,
  LinksTab,
  TimeLogsTab,
} from './WorkItemCollab';
import {
  WorkItemPriority,
  WorkItemSeverity,
  WorkItemStatus,
  WorkItemType,
  type CreateUpdateWorkItemDto,
  type WorkItemDto,
} from './types';

const TABS = ['Comments', 'Checklists', 'Attachments', 'Links', 'Time', 'Activity'] as const;
type Tab = (typeof TABS)[number];

interface DetailForm {
  title: string;
  description: string;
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
  const { hasPermission } = useAuth();
  const canUpdate = hasPermission('DevTracker.Hierarchy.WorkItems.Update');
  const canDelete = hasPermission('DevTracker.Hierarchy.WorkItems.Delete');

  const { data: item, isLoading } = useWorkItem(open ? workItemId ?? undefined : undefined);
  const { data: users = [] } = useUsers();
  const save = useSaveWorkItem();
  const changeStatus = useChangeStatus();
  const assign = useAssignWorkItem();
  const del = useDeleteWorkItem();

  const [tab, setTab] = useState<Tab>('Comments');
  const [previewDesc, setPreviewDesc] = useState(false);

  const { register, handleSubmit, reset, watch } = useForm<DetailForm>();

  useEffect(() => {
    if (item) {
      reset({
        title: item.title ?? '',
        description: item.description ?? '',
        type: item.type,
        priority: item.priority,
        severity: item.severity,
        storyPoints: item.storyPoints?.toString() ?? '',
        originalEstimateMinutes: item.originalEstimateMinutes?.toString() ?? '',
        remainingEstimateMinutes: item.remainingEstimateMinutes?.toString() ?? '',
        dueDate: toDateInput(item.dueDate),
      });
      setPreviewDesc(false);
    }
  }, [item, reset]);

  useEffect(() => {
    if (open) setTab('Comments');
  }, [open, workItemId]);

  function onSaveDetails(values: DetailForm) {
    if (!item) return;
    save.mutate({
      id: item.id,
      dto: buildDto(item, {
        title: values.title,
        description: values.description || null,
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
      del.mutate(item.id, { onSuccess: onClose });
    }
  }

  if (!open) return null;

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
            <div className="flex items-start justify-between border-b border-border p-4">
              <div className="flex items-center gap-2">
                <Badge variant={TYPE_VARIANTS[item.type]}>{TYPE_LABELS[item.type]}</Badge>
                <Badge variant={STATUS_VARIANTS[item.status]}>
                  {STATUS_LABELS[item.status]}
                </Badge>
                <Badge variant={PRIORITY_VARIANTS[item.priority]}>
                  {PRIORITY_LABELS[item.priority]}
                </Badge>
              </div>
              <div className="flex items-center gap-1">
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

            <div className="flex-1 overflow-y-auto">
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
                      {STATUS_OPTIONS.map((s) => (
                        <option key={s} value={s}>
                          {STATUS_LABELS[s]}
                        </option>
                      ))}
                    </Select>
                  </Field>
                  <Field label="Assignee" htmlFor="wi-assignee">
                    <Select
                      id="wi-assignee"
                      value={item.assigneeId ?? ''}
                      disabled={!canUpdate || assign.isPending}
                      onChange={(e) =>
                        e.target.value &&
                        assign.mutate({ id: item.id, assigneeId: e.target.value })
                      }
                    >
                      <option value="">Unassigned</option>
                      {users.map((u) => (
                        <option key={u.id} value={u.id}>
                          {userDisplayName(u)}
                        </option>
                      ))}
                    </Select>
                  </Field>
                </div>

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
                  <Field label="Est (min)" htmlFor="wi-est">
                    <input
                      id="wi-est"
                      type="number"
                      disabled={!canUpdate}
                      className="h-10 w-full rounded-md border border-border bg-input px-3 text-sm text-foreground disabled:opacity-50"
                      {...register('originalEstimateMinutes')}
                    />
                  </Field>
                  <Field label="Rem (min)" htmlFor="wi-rem">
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

                {item.assigneeId && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Avatar
                      size="sm"
                      name={userDisplayName(users.find((u) => u.id === item.assigneeId))}
                    />
                    Assigned to{' '}
                    {userDisplayName(users.find((u) => u.id === item.assigneeId))}
                  </div>
                )}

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
                {tab === 'Checklists' && <ChecklistsTab workItemId={item.id} />}
                {tab === 'Attachments' && <AttachmentsTab workItemId={item.id} />}
                {tab === 'Links' && <LinksTab workItemId={item.id} />}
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
    order: item.order,
    externalCode: item.externalCode,
    ...patch,
  };
}
