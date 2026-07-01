import { useMemo, useRef, useState } from 'react';
import { format, formatDistanceToNow } from 'date-fns';
import {
  ArrowRight,
  CheckSquare,
  Download,
  Eye,
  ExternalLink,
  GitFork,
  ListChecks,
  Paperclip,
  Pencil,
  Plus,
  Send,
  Square,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { Avatar, Badge, Button, EmptyState, Input, Spinner } from '@/components/ui';
import { Select } from '@/features/hierarchy/form-controls';
import { WorkItemPicker } from '@/features/common';
import { useUserMap } from '@/features/hierarchy/useUsers';
import { userDisplayName } from '@/features/hierarchy/types';
import { useAuth } from '@/features/auth/auth-context';
import { cn } from '@/lib/utils';
import {
  useActivity,
  useAddChecklist,
  useAddChecklistItem,
  useAddComment,
  useAddTimeLog,
  useAddWatcher,
  useAddWorkItemLink,
  useAssignLabel,
  useAttachments,
  useChecklists,
  useChildWorkItems,
  useComments,
  useDeleteAttachment,
  useDeleteChecklist,
  useDeleteChecklistItem,
  useDeleteComment,
  useDeleteLabel,
  useDeleteTimeLog,
  useDeleteWatcher,
  useDeleteWorkItemLink,
  useDownloadAttachment,
  useProjectLabels,
  useSaveLabel,
  useToggleChecklistItem,
  useTimeLogs,
  useUnassignLabel,
  useUploadAttachment,
  useWatchers,
  useWorkItemLabels,
  useWorkItemLinks,
  useWorkItems,
} from './hooks';
import {
  LINK_TYPE_COLORS,
  LINK_TYPE_GROUP_ORDER,
  LINK_TYPE_LABELS,
  LINK_TYPE_OPTIONS,
  STATUS_LABELS,
  STATUS_VARIANTS,
  TYPE_LABELS,
  formatMinutes,
} from './constants';
import { WorkItemLinkType, type LabelDto, type WorkItemDto } from './types';

function Loading() {
  return (
    <div className="flex justify-center py-8">
      <Spinner className="h-5 w-5 text-primary" />
    </div>
  );
}

function relTime(iso: string) {
  try {
    return formatDistanceToNow(new Date(iso), { addSuffix: true });
  } catch {
    return '';
  }
}

// --- Comments ----------------------------------------------------------------

export function CommentsTab({ workItemId }: { workItemId: string }) {
  const { data, isLoading } = useComments(workItemId);
  const add = useAddComment(workItemId);
  const del = useDeleteComment(workItemId);
  const userMap = useUserMap();
  const { user } = useAuth();
  const [text, setText] = useState('');

  const comments = data?.items ?? [];

  function submit() {
    const t = text.trim();
    if (!t) return;
    add.mutate(t, { onSuccess: () => setText('') });
  }

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <Input
          placeholder="Write a comment…"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              submit();
            }
          }}
        />
        <Button onClick={submit} isLoading={add.isPending} disabled={!text.trim()}>
          <Send className="h-4 w-4" />
        </Button>
      </div>

      {isLoading ? (
        <Loading />
      ) : comments.length === 0 ? (
        <p className="py-6 text-center text-sm text-muted-foreground">
          No comments yet. Start the conversation.
        </p>
      ) : (
        <ul className="space-y-3">
          {comments.map((c) => {
            const author = userDisplayName(userMap.get(c.creatorId ?? ''));
            const mine = c.creatorId === user?.id;
            return (
              <li key={c.id} className="flex gap-3">
                <Avatar size="sm" name={author} />
                <div className="flex-1 rounded-lg bg-muted px-3 py-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-foreground">{author}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground">
                        {relTime(c.creationTime)}
                      </span>
                      {mine && (
                        <button
                          onClick={() => del.mutate(c.id)}
                          className="text-muted-foreground hover:text-danger"
                          aria-label="Delete comment"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                  <p className="mt-0.5 whitespace-pre-wrap text-sm text-foreground">
                    {c.text}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

// --- Checklists --------------------------------------------------------------

export function ChecklistsTab({ workItemId }: { workItemId: string }) {
  const { data, isLoading } = useChecklists(workItemId);
  const addChecklist = useAddChecklist(workItemId);
  const delChecklist = useDeleteChecklist(workItemId);
  const addItem = useAddChecklistItem(workItemId);
  const toggleItem = useToggleChecklistItem(workItemId);
  const delItem = useDeleteChecklistItem(workItemId);

  const [newTitle, setNewTitle] = useState('');
  const [itemDrafts, setItemDrafts] = useState<Record<string, string>>({});

  const checklists = data?.items ?? [];

  if (isLoading) return <Loading />;

  return (
    <div className="space-y-5">
      <div className="flex gap-2">
        <Input
          placeholder="New checklist title…"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
        />
        <Button
          onClick={() =>
            newTitle.trim() &&
            addChecklist.mutate(newTitle.trim(), { onSuccess: () => setNewTitle('') })
          }
          isLoading={addChecklist.isPending}
          disabled={!newTitle.trim()}
        >
          <Plus className="h-4 w-4" /> Add
        </Button>
      </div>

      {checklists.length === 0 ? (
        <EmptyState
          icon={ListChecks}
          title="No checklists"
          description="Break this work item into a checklist of smaller steps."
          className="py-8"
        />
      ) : (
        checklists.map((cl) => {
          const items = cl.items ?? [];
          const done = items.filter((i) => i.isDone).length;
          const draft = itemDrafts[cl.id] ?? '';
          return (
            <div key={cl.id} className="rounded-lg border border-border p-3">
              <div className="mb-2 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-foreground">{cl.title}</span>
                  <Badge variant="outline">
                    {done}/{items.length}
                  </Badge>
                </div>
                <button
                  onClick={() => delChecklist.mutate(cl.id)}
                  className="text-muted-foreground hover:text-danger"
                  aria-label="Delete checklist"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              {items.length > 0 && (
                <div className="mb-2 h-1.5 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full bg-success transition-all"
                    style={{ width: `${items.length ? (done / items.length) * 100 : 0}%` }}
                  />
                </div>
              )}
              <ul className="space-y-1">
                {items
                  .slice()
                  .sort((a, b) => a.order - b.order)
                  .map((it) => (
                    <li key={it.id} className="group flex items-center gap-2">
                      <button
                        onClick={() =>
                          toggleItem.mutate({
                            checklistId: cl.id,
                            itemId: it.id,
                            isDone: !it.isDone,
                          })
                        }
                        className="text-muted-foreground hover:text-primary"
                      >
                        {it.isDone ? (
                          <CheckSquare className="h-4 w-4 text-success" />
                        ) : (
                          <Square className="h-4 w-4" />
                        )}
                      </button>
                      <span
                        className={
                          it.isDone
                            ? 'flex-1 text-sm text-muted-foreground line-through'
                            : 'flex-1 text-sm text-foreground'
                        }
                      >
                        {it.text}
                      </span>
                      <button
                        onClick={() => delItem.mutate({ checklistId: cl.id, itemId: it.id })}
                        className="text-muted-foreground opacity-0 transition-opacity hover:text-danger group-hover:opacity-100"
                        aria-label="Delete item"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </li>
                  ))}
              </ul>
              <div className="mt-2 flex gap-2">
                <Input
                  className="h-8 text-xs"
                  placeholder="Add an item…"
                  value={draft}
                  onChange={(e) =>
                    setItemDrafts((d) => ({ ...d, [cl.id]: e.target.value }))
                  }
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && draft.trim()) {
                      addItem.mutate(
                        { checklistId: cl.id, text: draft.trim() },
                        { onSuccess: () => setItemDrafts((d) => ({ ...d, [cl.id]: '' })) },
                      );
                    }
                  }}
                />
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}

// --- Attachments -------------------------------------------------------------

export function AttachmentsTab({ workItemId }: { workItemId: string }) {
  const { data, isLoading } = useAttachments(workItemId);
  const upload = useUploadAttachment(workItemId);
  const del = useDeleteAttachment(workItemId);
  const download = useDownloadAttachment();
  const fileRef = useRef<HTMLInputElement>(null);

  const attachments = data?.items ?? [];

  return (
    <div className="space-y-4">
      <input
        ref={fileRef}
        type="file"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) upload.mutate(file);
          e.target.value = '';
        }}
      />
      <Button
        variant="outline"
        onClick={() => fileRef.current?.click()}
        isLoading={upload.isPending}
      >
        <Upload className="h-4 w-4" /> Upload file
      </Button>

      {isLoading ? (
        <Loading />
      ) : attachments.length === 0 ? (
        <EmptyState
          icon={Paperclip}
          title="No attachments"
          description="Upload files to attach them to this work item."
          className="py-8"
        />
      ) : (
        <ul className="divide-y divide-border rounded-lg border border-border">
          {attachments.map((a) => (
            <li key={a.id} className="flex items-center gap-3 px-3 py-2">
              <Paperclip className="h-4 w-4 text-muted-foreground" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm text-foreground">{a.fileName}</p>
                <p className="text-xs text-muted-foreground">
                  {(a.sizeBytes / 1024).toFixed(1)} KB
                </p>
              </div>
              <button
                onClick={() => download.mutate(a.id)}
                className="text-muted-foreground hover:text-primary"
                aria-label="Download"
              >
                <Download className="h-4 w-4" />
              </button>
              <button
                onClick={() => del.mutate(a.id)}
                className="text-muted-foreground hover:text-danger"
                aria-label="Delete"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// --- Labels ------------------------------------------------------------------

/** Small coloured chip for a label. */
export function LabelChip({
  label,
  onRemove,
}: {
  label: LabelDto;
  onRemove?: () => void;
}) {
  const color = label.color || '#64748b';
  return (
    <span
      className="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium"
      style={{
        color,
        borderColor: color,
        backgroundColor: `${color}1a`,
      }}
    >
      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: color }} />
      {label.name}
      {onRemove && (
        <button
          onClick={onRemove}
          className="ml-0.5 opacity-70 hover:opacity-100"
          aria-label={`Remove label ${label.name ?? ''}`}
        >
          <X className="h-3 w-3" />
        </button>
      )}
    </span>
  );
}

const DEFAULT_LABEL_COLOR = '#6366f1';

export function LabelsTab({ workItem }: { workItem: WorkItemDto }) {
  const { hasPermission } = useAuth();
  const canManage = hasPermission('DevTracker.Collaboration.Labels.Manage');
  // Only fetch labels if the user can view them, so roles without label access
  // don't hit a 403 error state on a work item they legitimately opened.
  const canView = canManage || hasPermission('DevTracker.Collaboration.Labels');

  const projectLabels = useProjectLabels(workItem.projectId, canView);
  const assigned = useWorkItemLabels(workItem.id, canView);
  const assign = useAssignLabel(workItem.id);
  const unassign = useUnassignLabel(workItem.id);
  const save = useSaveLabel(workItem.projectId);
  const del = useDeleteLabel(workItem.projectId);

  const [name, setName] = useState('');
  const [color, setColor] = useState(DEFAULT_LABEL_COLOR);
  const [editing, setEditing] = useState<LabelDto | null>(null);

  const all = projectLabels.data?.items ?? [];
  const assignedList = assigned.data?.items ?? [];
  const assignedIds = new Set(assignedList.map((l) => l.id));
  const available = all.filter((l) => !assignedIds.has(l.id));

  function submitLabel() {
    const trimmed = name.trim();
    if (!trimmed) return;
    save.mutate(
      {
        id: editing?.id,
        dto: { projectId: workItem.projectId, name: trimmed, color },
      },
      {
        onSuccess: () => {
          setName('');
          setColor(DEFAULT_LABEL_COLOR);
          setEditing(null);
        },
      },
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
          On this work item
        </p>
        {assigned.isLoading ? (
          <Loading />
        ) : assignedList.length === 0 ? (
          <p className="text-sm text-muted-foreground">No labels assigned.</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {assignedList.map((l) => (
              <LabelChip
                key={l.id}
                label={l}
                onRemove={canManage ? () => unassign.mutate(l.id) : undefined}
              />
            ))}
          </div>
        )}
      </div>

      {canManage && (
        <div>
          <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Add existing label
          </p>
          {projectLabels.isLoading ? (
            <Loading />
          ) : available.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No more project labels to add.
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {available.map((l) => (
                <button
                  key={l.id}
                  onClick={() => assign.mutate(l.id)}
                  className="transition-opacity hover:opacity-80"
                  aria-label={`Assign label ${l.name ?? ''}`}
                >
                  <LabelChip label={l} />
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {canManage && (
        <div className="rounded-lg border border-border p-3">
          <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
            {editing ? 'Edit label' : 'Create label'}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="color"
              value={color}
              onChange={(e) => setColor(e.target.value)}
              className="h-9 w-10 cursor-pointer rounded border border-border bg-transparent"
              aria-label="Label colour"
            />
            <Input
              className="flex-1"
              placeholder="Label name…"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') submitLabel();
              }}
            />
            <Button onClick={submitLabel} isLoading={save.isPending} disabled={!name.trim()}>
              {editing ? 'Save' : <Plus className="h-4 w-4" />}
            </Button>
            {editing && (
              <Button
                variant="outline"
                onClick={() => {
                  setEditing(null);
                  setName('');
                  setColor(DEFAULT_LABEL_COLOR);
                }}
              >
                Cancel
              </Button>
            )}
          </div>

          {all.length > 0 && (
            <ul className="mt-3 space-y-1">
              {all.map((l) => (
                <li key={l.id} className="flex items-center justify-between gap-2">
                  <LabelChip label={l} />
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        setEditing(l);
                        setName(l.name ?? '');
                        setColor(l.color || DEFAULT_LABEL_COLOR);
                      }}
                      className="text-muted-foreground hover:text-primary"
                      aria-label="Edit label"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => {
                        if (window.confirm(`Delete label "${l.name}"?`)) del.mutate(l.id);
                      }}
                      className="text-muted-foreground hover:text-danger"
                      aria-label="Delete label"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

// --- Watchers ----------------------------------------------------------------

export function WatchersTab({ workItemId }: { workItemId: string }) {
  const { hasPermission, user } = useAuth();
  const canManage = hasPermission('DevTracker.Collaboration.Watchers.Manage');
  const { data, isLoading } = useWatchers(workItemId);
  const add = useAddWatcher(workItemId);
  const del = useDeleteWatcher(workItemId);
  const userMap = useUserMap();

  const watchers = data?.items ?? [];
  const mine = watchers.find((w) => w.userId === user?.id);

  return (
    <div className="space-y-4">
      {canManage && (
        <Button
          variant={mine ? 'outline' : 'primary'}
          onClick={() => {
            if (mine) del.mutate(mine.id);
            else if (user?.id) add.mutate(user.id);
          }}
          isLoading={add.isPending || del.isPending}
          disabled={!user?.id}
        >
          <Eye className="h-4 w-4" /> {mine ? 'Unwatch' : 'Watch'}
        </Button>
      )}

      {isLoading ? (
        <Loading />
      ) : watchers.length === 0 ? (
        <p className="py-6 text-center text-sm text-muted-foreground">
          No one is watching this work item yet.
        </p>
      ) : (
        <ul className="space-y-2">
          {watchers.map((w) => (
            <li
              key={w.id}
              className="flex items-center justify-between rounded-lg border border-border px-3 py-2"
            >
              <div className="flex items-center gap-2">
                <Avatar size="sm" name={userDisplayName(userMap.get(w.userId))} />
                <span className="text-sm text-foreground">
                  {userDisplayName(userMap.get(w.userId))}
                  {w.userId === user?.id && (
                    <span className="ml-1 text-xs text-muted-foreground">(you)</span>
                  )}
                </span>
              </div>
              {canManage && (
                <button
                  onClick={() => del.mutate(w.id)}
                  className="text-muted-foreground hover:text-danger"
                  aria-label="Remove watcher"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// --- Relationships (links + parent/children) ---------------------------------

function LinkedItemRow({
  title,
  meta,
  onOpen,
  onDelete,
}: {
  title: string;
  meta?: React.ReactNode;
  onOpen: () => void;
  onDelete?: () => void;
}) {
  return (
    <li className="flex items-center justify-between gap-2 rounded-lg border border-border px-3 py-2">
      <button
        onClick={onOpen}
        className="group flex min-w-0 flex-1 items-center gap-2 text-left"
      >
        <ExternalLink className="h-3.5 w-3.5 shrink-0 text-muted-foreground group-hover:text-primary" />
        <span className="truncate text-sm text-foreground group-hover:text-primary">
          {title}
        </span>
        {meta}
      </button>
      {onDelete && (
        <button
          onClick={onDelete}
          className="text-muted-foreground hover:text-danger"
          aria-label="Remove link"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      )}
    </li>
  );
}

export function RelationshipsTab({
  workItem,
  onOpenItem,
}: {
  workItem: WorkItemDto;
  onOpenItem: (id: string) => void;
}) {
  const { hasPermission } = useAuth();
  const canManage = hasPermission('DevTracker.Collaboration.Links.Manage');

  const { data, isLoading } = useWorkItemLinks(workItem.id);
  const add = useAddWorkItemLink(workItem.id);
  const del = useDeleteWorkItemLink(workItem.id);

  // Resolve titles/status for linked, parent and child items from the project set.
  const projectItems = useWorkItems({ projectId: workItem.projectId });
  const itemMap = useMemo(() => {
    const m = new Map<string, WorkItemDto>();
    (projectItems.data?.items ?? []).forEach((w) => m.set(w.id, w));
    return m;
  }, [projectItems.data]);

  const parentId = workItem.parentWorkItemId;
  const children = useChildWorkItems(workItem.id);
  const childList = children.data?.items ?? [];

  const [target, setTarget] = useState<string | null>(null);
  const [type, setType] = useState<WorkItemLinkType>(WorkItemLinkType.RelatedTo);

  const links = data?.items ?? [];
  const grouped = useMemo(() => {
    const g = new Map<WorkItemLinkType, typeof links>();
    for (const l of links) {
      const arr = g.get(l.type) ?? [];
      arr.push(l);
      g.set(l.type, arr);
    }
    return g;
  }, [links]);

  function titleFor(id: string): string {
    const wi = itemMap.get(id);
    return wi ? `${TYPE_LABELS[wi.type]}: ${wi.title ?? ''}` : `${id.slice(0, 8)}…`;
  }
  function metaFor(id: string): React.ReactNode {
    const wi = itemMap.get(id);
    if (!wi) return null;
    return (
      <Badge variant={STATUS_VARIANTS[wi.status]}>{STATUS_LABELS[wi.status]}</Badge>
    );
  }

  return (
    <div className="space-y-5">
      {/* Parent / children drill-down */}
      {(parentId || childList.length > 0) && (
        <div className="space-y-3 rounded-lg border border-border p-3">
          <p className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-muted-foreground">
            <GitFork className="h-3.5 w-3.5" /> Hierarchy
          </p>
          {parentId && (
            <div>
              <p className="mb-1 text-xs text-muted-foreground">Parent</p>
              <ul>
                <LinkedItemRow
                  title={titleFor(parentId)}
                  meta={metaFor(parentId)}
                  onOpen={() => onOpenItem(parentId)}
                />
              </ul>
            </div>
          )}
          {childList.length > 0 && (
            <div>
              <p className="mb-1 text-xs text-muted-foreground">
                Children ({childList.length})
              </p>
              <ul className="space-y-1.5">
                {childList.map((c) => (
                  <LinkedItemRow
                    key={c.id}
                    title={`${TYPE_LABELS[c.type]}: ${c.title ?? ''}`}
                    meta={<Badge variant={STATUS_VARIANTS[c.status]}>{STATUS_LABELS[c.status]}</Badge>}
                    onOpen={() => onOpenItem(c.id)}
                  />
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Add link */}
      {canManage && (
        <div className="flex flex-wrap items-center gap-2">
          <Select
            className="w-40"
            value={type}
            onChange={(e) => setType(Number(e.target.value) as WorkItemLinkType)}
          >
            {LINK_TYPE_OPTIONS.map((t) => (
              <option key={t} value={t}>
                {LINK_TYPE_LABELS[t]}
              </option>
            ))}
          </Select>
          <div className="min-w-[12rem] flex-1">
            <WorkItemPicker
              value={target}
              onChange={setTarget}
              projectId={workItem.projectId}
              excludeId={workItem.id}
              placeholder="Find a work item…"
            />
          </div>
          <Button
            onClick={() =>
              target &&
              add.mutate(
                { targetWorkItemId: target, type },
                { onSuccess: () => setTarget(null) },
              )
            }
            isLoading={add.isPending}
            disabled={!target}
          >
            <Plus className="h-4 w-4" />
          </Button>
        </div>
      )}

      {/* Grouped links */}
      {isLoading ? (
        <Loading />
      ) : links.length === 0 ? (
        <p className="py-6 text-center text-sm text-muted-foreground">
          No linked work items.
        </p>
      ) : (
        <div className="space-y-4">
          {LINK_TYPE_GROUP_ORDER.filter((t) => grouped.has(t)).map((t) => (
            <div key={t}>
              <p
                className={cn(
                  'mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide',
                  LINK_TYPE_COLORS[t],
                )}
              >
                <ArrowRight className="h-3.5 w-3.5" /> {LINK_TYPE_LABELS[t]}
              </p>
              <ul className="space-y-1.5">
                {(grouped.get(t) ?? []).map((l) => (
                  <LinkedItemRow
                    key={l.id}
                    title={titleFor(l.targetWorkItemId)}
                    meta={metaFor(l.targetWorkItemId)}
                    onOpen={() => onOpenItem(l.targetWorkItemId)}
                    onDelete={canManage ? () => del.mutate(l.id) : undefined}
                  />
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// --- Time logs ---------------------------------------------------------------

export function TimeLogsTab({ workItemId }: { workItemId: string }) {
  const { data, isLoading } = useTimeLogs(workItemId);
  const add = useAddTimeLog(workItemId);
  const del = useDeleteTimeLog(workItemId);
  const userMap = useUserMap();
  const { user } = useAuth();

  const [minutes, setMinutes] = useState('');
  const [workedOn, setWorkedOn] = useState(() => new Date().toISOString().slice(0, 10));
  const [notes, setNotes] = useState('');

  const logs = data?.items ?? [];
  const total = logs.reduce((sum, l) => sum + l.minutes, 0);

  function submit() {
    const mins = Number(minutes);
    if (!mins || !user?.id) return;
    add.mutate(
      { userId: user.id, minutes: mins, workedOn: new Date(workedOn).toISOString(), notes },
      {
        onSuccess: () => {
          setMinutes('');
          setNotes('');
        },
      },
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2">
        <Input
          type="number"
          placeholder="Minutes"
          value={minutes}
          onChange={(e) => setMinutes(e.target.value)}
        />
        <Input
          type="date"
          value={workedOn}
          onChange={(e) => setWorkedOn(e.target.value)}
        />
        <Input
          className="col-span-2"
          placeholder="Notes (optional)"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
      </div>
      <Button onClick={submit} isLoading={add.isPending} disabled={!Number(minutes)}>
        <Plus className="h-4 w-4" /> Log time
      </Button>

      {isLoading ? (
        <Loading />
      ) : logs.length === 0 ? (
        <p className="py-6 text-center text-sm text-muted-foreground">
          No time logged yet.
        </p>
      ) : (
        <>
          <p className="text-sm text-muted-foreground">
            Total logged: <span className="font-medium text-foreground">{formatMinutes(total)}</span>
          </p>
          <ul className="space-y-2">
            {logs.map((l) => (
              <li
                key={l.id}
                className="flex items-center justify-between rounded-lg border border-border px-3 py-2"
              >
                <div className="min-w-0">
                  <p className="text-sm text-foreground">
                    {formatMinutes(l.minutes)}
                    <span className="ml-2 text-xs text-muted-foreground">
                      {userDisplayName(userMap.get(l.userId))} ·{' '}
                      {new Date(l.workedOn).toLocaleDateString()}
                    </span>
                  </p>
                  {l.notes && <p className="text-xs text-muted-foreground">{l.notes}</p>}
                </div>
                <button
                  onClick={() => del.mutate(l.id)}
                  className="text-muted-foreground hover:text-danger"
                  aria-label="Delete time log"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

// --- Activity ----------------------------------------------------------------

/** Turn "CommentAdded" / "StatusChanged" into "Comment added". */
function humanizeAction(action: string | null): string {
  if (!action) return 'updated this item';
  const spaced = action.replace(/([a-z0-9])([A-Z])/g, '$1 $2');
  return spaced.charAt(0).toLowerCase() + spaced.slice(1);
}

function absTime(iso: string): string {
  try {
    return format(new Date(iso), 'PP p');
  } catch {
    return '';
  }
}

export function ActivityTab({ workItemId }: { workItemId: string }) {
  const { data, isLoading } = useActivity(workItemId);
  const userMap = useUserMap();
  const logs = data?.items ?? [];

  if (isLoading) return <Loading />;
  if (logs.length === 0)
    return (
      <p className="py-6 text-center text-sm text-muted-foreground">No activity recorded.</p>
    );

  return (
    <ol className="relative space-y-4 border-l border-border pl-5">
      {logs.map((a) => {
        const actor = userDisplayName(userMap.get(a.userId ?? ''));
        return (
          <li key={a.id} className="relative text-sm">
            <span className="absolute -left-[1.4rem] top-1 h-2.5 w-2.5 rounded-full border-2 border-surface bg-primary" />
            <div className="flex flex-wrap items-center gap-1.5">
              <Avatar size="sm" name={actor} />
              <span className="font-medium text-foreground">{actor}</span>
              <span className="text-muted-foreground">{humanizeAction(a.action)}</span>
            </div>
            {a.dataJson && (
              <p className="mt-0.5 truncate text-xs text-muted-foreground">{a.dataJson}</p>
            )}
            <p className="mt-0.5 text-xs text-muted-foreground" title={absTime(a.timestamp)}>
              {relTime(a.timestamp)} · {absTime(a.timestamp)}
            </p>
          </li>
        );
      })}
    </ol>
  );
}
