import { useRef, useState } from 'react';
import { formatDistanceToNow } from 'date-fns';
import {
  CheckSquare,
  Download,
  ListChecks,
  Paperclip,
  Plus,
  Send,
  Square,
  Trash2,
  Upload,
} from 'lucide-react';
import { Avatar, Badge, Button, EmptyState, Input, Spinner } from '@/components/ui';
import { Select } from '@/features/hierarchy/form-controls';
import { useUserMap } from '@/features/hierarchy/useUsers';
import { userDisplayName } from '@/features/hierarchy/types';
import { useAuth } from '@/features/auth/auth-context';
import {
  useActivity,
  useAddChecklist,
  useAddChecklistItem,
  useAddComment,
  useAddTimeLog,
  useAddWorkItemLink,
  useAttachments,
  useChecklists,
  useComments,
  useDeleteAttachment,
  useDeleteChecklist,
  useDeleteChecklistItem,
  useDeleteComment,
  useDeleteTimeLog,
  useDeleteWorkItemLink,
  useDownloadAttachment,
  useToggleChecklistItem,
  useTimeLogs,
  useUploadAttachment,
  useWorkItemLinks,
} from './hooks';
import { LINK_TYPE_LABELS, LINK_TYPE_OPTIONS, formatMinutes } from './constants';
import { WorkItemLinkType } from './types';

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

// --- Links -------------------------------------------------------------------

export function LinksTab({ workItemId }: { workItemId: string }) {
  const { data, isLoading } = useWorkItemLinks(workItemId);
  const add = useAddWorkItemLink(workItemId);
  const del = useDeleteWorkItemLink(workItemId);
  const [target, setTarget] = useState('');
  const [type, setType] = useState<WorkItemLinkType>(WorkItemLinkType.RelatesTo);

  const links = data?.items ?? [];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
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
        <Input
          className="flex-1"
          placeholder="Target work item ID…"
          value={target}
          onChange={(e) => setTarget(e.target.value)}
        />
        <Button
          onClick={() =>
            target.trim() &&
            add.mutate(
              { targetWorkItemId: target.trim(), type },
              { onSuccess: () => setTarget('') },
            )
          }
          isLoading={add.isPending}
          disabled={!target.trim()}
        >
          <Plus className="h-4 w-4" />
        </Button>
      </div>

      {isLoading ? (
        <Loading />
      ) : links.length === 0 ? (
        <p className="py-6 text-center text-sm text-muted-foreground">
          No linked work items.
        </p>
      ) : (
        <ul className="space-y-2">
          {links.map((l) => (
            <li
              key={l.id}
              className="flex items-center justify-between rounded-lg border border-border px-3 py-2"
            >
              <div className="min-w-0">
                <Badge variant="outline">{LINK_TYPE_LABELS[l.type]}</Badge>
                <span className="ml-2 font-mono text-xs text-muted-foreground">
                  {l.targetWorkItemId.slice(0, 8)}
                </span>
              </div>
              <button
                onClick={() => del.mutate(l.id)}
                className="text-muted-foreground hover:text-danger"
                aria-label="Remove link"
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
    <ul className="space-y-3">
      {logs.map((a) => (
        <li key={a.id} className="flex gap-3 text-sm">
          <div className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary" />
          <div>
            <p className="text-foreground">
              <span className="font-medium">
                {userDisplayName(userMap.get(a.userId ?? ''))}
              </span>{' '}
              {a.action}
            </p>
            <p className="text-xs text-muted-foreground">{relTime(a.timestamp)}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
