import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { format, parseISO } from 'date-fns';
import {
  CalendarClock,
  ClipboardList,
  Clock,
  FolderKanban,
  Layers,
  Pencil,
  Plus,
  Repeat,
  Trash2,
  User,
} from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  EmptyState,
  Modal,
  Spinner,
} from '@/components/ui';
import { Combobox, UserPicker } from '@/features/common';
import { toastError, toastSuccess } from '@/features/common';
import { useAuth } from '@/features/auth';
import { useUserMap } from '@/features/hierarchy/useUsers';
import { userDisplayName } from '@/features/hierarchy/types';
import { PageHeader } from '@/components/layout/PageHeader';
import {
  useAddWalkthroughNote,
  useDeleteWalkthrough,
  usePartitionedWalkthroughs,
  useProcessOptions,
  useProjectOptions,
  useSaveWalkthrough,
  useWalkthroughs,
} from './hooks';
import { CADENCE_OPTIONS, type WalkthroughDto } from './types';

function safeDateTime(value: string | null): string {
  if (!value) return 'Not scheduled';
  try {
    return format(parseISO(value), "EEE, MMM d 'at' h:mm a");
  } catch {
    return value;
  }
}

function safeDate(value: string): string {
  try {
    return format(parseISO(value), 'MMM d, yyyy');
  } catch {
    return value;
  }
}

/** Converts an ISO string to the value shape a <input type="datetime-local"> expects. */
function toLocalInput(value: string | null): string {
  if (!value) return '';
  try {
    const d = parseISO(value);
    return format(d, "yyyy-MM-dd'T'HH:mm");
  } catch {
    return '';
  }
}

const inputClass =
  'flex h-9 w-full rounded-md border border-border bg-input px-3 py-2 text-sm text-foreground shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:border-primary';
const textareaClass =
  'flex w-full rounded-md border border-border bg-input px-3 py-2 text-sm text-foreground shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:border-primary resize-y';

export function WalkthroughsView() {
  const { hasPermission } = useAuth();
  const userMap = useUserMap();
  const nameFor = (id: string | null | undefined): string =>
    userDisplayName(id ? userMap.get(id) : undefined);

  const canCreate = hasPermission('DevTracker.Walkthroughs.Create');
  const canUpdate = hasPermission('DevTracker.Walkthroughs.Update');
  const canDelete = hasPermission('DevTracker.Walkthroughs.Delete');
  const canRecord = hasPermission('DevTracker.Walkthroughs.RecordNotes');

  const listQuery = useWalkthroughs();
  const { upcoming, past } = usePartitionedWalkthroughs(listQuery.data);
  const deleteMutation = useDeleteWalkthrough();

  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [editing, setEditing] = useState<WalkthroughDto | null>(null);
  const [noteTarget, setNoteTarget] = useState<WalkthroughDto | null>(null);

  function openCreate() {
    setEditing(null);
    setScheduleOpen(true);
  }
  function openEdit(w: WalkthroughDto) {
    setEditing(w);
    setScheduleOpen(true);
  }

  async function onDelete(w: WalkthroughDto) {
    if (!window.confirm(`Delete walkthrough "${w.title}"? Its recorded sessions will be removed.`)) {
      return;
    }
    try {
      await deleteMutation.mutateAsync(w.id);
      toastSuccess('Walkthrough deleted');
    } catch {
      toastError('Could not delete walkthrough');
    }
  }

  return (
    <div>
      <PageHeader
        title="Walkthroughs"
        description="Recurring ~30-minute per-builder review sessions. Schedule them, then record notes and outcomes against the builder's process over time."
        actions={
          canCreate ? (
            <Button onClick={openCreate}>
              <Plus className="h-4 w-4" /> Schedule walkthrough
            </Button>
          ) : undefined
        }
      />

      {listQuery.isLoading ? (
        <div className="flex items-center justify-center py-16 text-muted-foreground">
          <Spinner className="h-6 w-6" />
        </div>
      ) : listQuery.isError ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
            <p className="text-sm text-danger">Something went wrong loading walkthroughs.</p>
            <Button variant="outline" size="sm" onClick={() => listQuery.refetch()}>
              Retry
            </Button>
          </CardContent>
        </Card>
      ) : (listQuery.data?.length ?? 0) === 0 ? (
        <Card>
          <CardContent className="p-0">
            <EmptyState
              icon={CalendarClock}
              title="No walkthroughs scheduled"
              description={
                canCreate
                  ? 'Schedule a recurring per-builder review session to get started.'
                  : 'No walkthroughs have been scheduled yet.'
              }
              className="border-0"
            />
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-8">
          <Section
            title="Upcoming"
            icon={<CalendarClock className="h-4 w-4" />}
            count={upcoming.length}
          >
            {upcoming.length === 0 ? (
              <p className="text-sm text-muted-foreground">No upcoming sessions scheduled.</p>
            ) : (
              upcoming.map((w) => (
                <WalkthroughCard
                  key={w.id}
                  walkthrough={w}
                  nameFor={nameFor}
                  canUpdate={canUpdate}
                  canDelete={canDelete}
                  canRecord={canRecord}
                  onEdit={() => openEdit(w)}
                  onDelete={() => onDelete(w)}
                  onRecord={() => setNoteTarget(w)}
                />
              ))
            )}
          </Section>

          <Section
            title="Past & unscheduled"
            icon={<ClipboardList className="h-4 w-4" />}
            count={past.length}
          >
            {past.length === 0 ? (
              <p className="text-sm text-muted-foreground">Nothing here yet.</p>
            ) : (
              past.map((w) => (
                <WalkthroughCard
                  key={w.id}
                  walkthrough={w}
                  nameFor={nameFor}
                  canUpdate={canUpdate}
                  canDelete={canDelete}
                  canRecord={canRecord}
                  onEdit={() => openEdit(w)}
                  onDelete={() => onDelete(w)}
                  onRecord={() => setNoteTarget(w)}
                />
              ))
            )}
          </Section>
        </div>
      )}

      <ScheduleModal
        open={scheduleOpen}
        onClose={() => setScheduleOpen(false)}
        editing={editing}
      />
      <RecordNoteModal
        walkthrough={noteTarget}
        onClose={() => setNoteTarget(null)}
        nameFor={nameFor}
      />
    </div>
  );
}

function Section({
  title,
  icon,
  count,
  children,
}: {
  title: string;
  icon: React.ReactNode;
  count: number;
  children: React.ReactNode;
}) {
  return (
    <section>
      <div className="mb-3 flex items-center gap-2">
        <span className="text-muted-foreground">{icon}</span>
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          {title}
        </h2>
        <Badge variant="outline">{count}</Badge>
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">{children}</div>
    </section>
  );
}

function WalkthroughCard({
  walkthrough: w,
  nameFor,
  canUpdate,
  canDelete,
  canRecord,
  onEdit,
  onDelete,
  onRecord,
}: {
  walkthrough: WalkthroughDto;
  nameFor: (id: string | null | undefined) => string;
  canUpdate: boolean;
  canDelete: boolean;
  canRecord: boolean;
  onEdit: () => void;
  onDelete: () => void;
  onRecord: () => void;
}) {
  const notes = useMemo(
    () =>
      [...(w.notes ?? [])].sort(
        (a, b) => new Date(b.sessionDate).getTime() - new Date(a.sessionDate).getTime(),
      ),
    [w.notes],
  );

  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between gap-2">
        <div className="min-w-0">
          <CardTitle className="truncate">{w.title}</CardTitle>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
            <User className="h-3.5 w-3.5" /> {nameFor(w.builderId)}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          {canRecord && (
            <Button variant="outline" size="sm" onClick={onRecord}>
              <ClipboardList className="h-3.5 w-3.5" /> Record
            </Button>
          )}
          {canUpdate && (
            <Button variant="ghost" size="icon" onClick={onEdit} aria-label="Edit walkthrough">
              <Pencil className="h-4 w-4" />
            </Button>
          )}
          {canDelete && (
            <Button variant="ghost" size="icon" onClick={onDelete} aria-label="Delete walkthrough">
              <Trash2 className="h-4 w-4 text-danger" />
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex flex-wrap gap-2">
          <Badge variant="outline" className="gap-1">
            <Repeat className="h-3 w-3" /> {w.cadence}
          </Badge>
          <Badge variant="outline" className="gap-1">
            <Clock className="h-3 w-3" /> {w.durationMinutes} min
          </Badge>
          <Badge variant="outline" className="gap-1">
            <CalendarClock className="h-3 w-3" /> {safeDateTime(w.nextSessionAt)}
          </Badge>
        </div>

        {w.description && <p className="text-sm text-muted-foreground">{w.description}</p>}

        <div className="border-t border-border pt-3">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Session history ({notes.length})
          </p>
          {notes.length === 0 ? (
            <p className="text-sm text-muted-foreground">No sessions recorded yet.</p>
          ) : (
            <ul className="space-y-2">
              {notes.map((n) => (
                <li key={n.id} className="rounded-lg border border-border p-3 text-sm">
                  <div className="mb-1 flex items-center justify-between gap-2">
                    <span className="font-medium text-foreground">{safeDate(n.sessionDate)}</span>
                    <span className="text-xs text-muted-foreground">{nameFor(n.authorId)}</span>
                  </div>
                  <p className="whitespace-pre-wrap text-foreground">{n.notes}</p>
                  {n.outcome && (
                    <p className="mt-1.5 flex gap-1.5 text-sm">
                      <span className="shrink-0 font-medium text-success">Outcome</span>
                      <span className="text-foreground">{n.outcome}</span>
                    </p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

interface ScheduleFormValues {
  title: string;
  cadence: string;
  nextSessionAt: string;
  durationMinutes: number;
  description: string;
}

function ScheduleModal({
  open,
  onClose,
  editing,
}: {
  open: boolean;
  onClose: () => void;
  editing: WalkthroughDto | null;
}) {
  const saveMutation = useSaveWalkthrough();
  const { data: projects } = useProjectOptions();
  const [builderId, setBuilderId] = useState<string | null>(null);
  const [projectId, setProjectId] = useState<string | null>(null);
  const [processId, setProcessId] = useState<string | null>(null);
  const { data: processes } = useProcessOptions(projectId);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ScheduleFormValues>();

  // Re-seed local state whenever the modal opens for a new/edited walkthrough.
  const seededKey = editing?.id ?? 'new';
  useMemo(() => {
    if (!open) return;
    setBuilderId(editing?.builderId ?? null);
    setProjectId(editing?.projectId ?? null);
    setProcessId(editing?.processId ?? null);
    reset({
      title: editing?.title ?? '',
      cadence: editing?.cadence ?? 'Weekly',
      nextSessionAt: toLocalInput(editing?.nextSessionAt ?? null),
      durationMinutes: editing?.durationMinutes ?? 30,
      description: editing?.description ?? '',
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, seededKey]);

  async function onSubmit(values: ScheduleFormValues) {
    if (!builderId) {
      toastError('Select the builder being reviewed');
      return;
    }
    try {
      await saveMutation.mutateAsync({
        id: editing?.id,
        dto: {
          title: values.title.trim(),
          description: values.description.trim() || null,
          builderId,
          projectId: projectId || null,
          processId: processId || null,
          cadence: values.cadence,
          nextSessionAt: values.nextSessionAt
            ? new Date(values.nextSessionAt).toISOString()
            : null,
          durationMinutes: Number(values.durationMinutes) || 30,
        },
      });
      toastSuccess(editing ? 'Walkthrough updated' : 'Walkthrough scheduled');
      onClose();
    } catch {
      toastError('Could not save walkthrough');
    }
  }

  const projectOptions = (projects ?? []).map((p) => ({
    value: p.id,
    label: p.title ?? 'Untitled project',
  }));
  const processOptions = (processes ?? []).map((p) => ({
    value: p.id,
    label: p.title ?? 'Untitled process',
  }));

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editing ? 'Edit walkthrough' : 'Schedule walkthrough'}
      description="A recurring per-builder review session against a project/process."
      className="max-w-lg"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Field label="Title" error={errors.title?.message}>
          <input
            className={inputClass}
            placeholder="e.g. Weekly walkthrough — Auth module"
            {...register('title', { required: 'A title is required' })}
          />
        </Field>

        <Field label="Builder (person being reviewed)" icon={<User className="h-3.5 w-3.5" />}>
          <UserPicker value={builderId} onChange={setBuilderId} placeholder="Select a builder…" />
        </Field>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Project" icon={<FolderKanban className="h-3.5 w-3.5" />}>
            <Combobox
              value={projectId}
              onChange={(v) => {
                setProjectId(v);
                setProcessId(null);
              }}
              options={projectOptions}
              placeholder="Optional project…"
            />
          </Field>
          <Field label="Process" icon={<Layers className="h-3.5 w-3.5" />}>
            <Combobox
              value={processId}
              onChange={setProcessId}
              options={processOptions}
              placeholder="Optional process…"
            />
          </Field>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Field label="Cadence" icon={<Repeat className="h-3.5 w-3.5" />}>
            <select className={inputClass} {...register('cadence', { required: true })}>
              {CADENCE_OPTIONS.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </Field>
          <Field
            label="Next session"
            icon={<CalendarClock className="h-3.5 w-3.5" />}
            className="sm:col-span-1"
          >
            <input type="datetime-local" className={inputClass} {...register('nextSessionAt')} />
          </Field>
          <Field label="Duration (min)" icon={<Clock className="h-3.5 w-3.5" />}>
            <input
              type="number"
              min={1}
              max={480}
              className={inputClass}
              {...register('durationMinutes', { valueAsNumber: true })}
            />
          </Field>
        </div>

        <Field label="Notes / agenda (optional)">
          <textarea rows={2} className={textareaClass} {...register('description')} />
        </Field>

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" isLoading={saveMutation.isPending}>
            {editing ? 'Save changes' : 'Schedule'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

interface NoteFormValues {
  sessionDate: string;
  notes: string;
  outcome: string;
}

function RecordNoteModal({
  walkthrough,
  onClose,
  nameFor,
}: {
  walkthrough: WalkthroughDto | null;
  onClose: () => void;
  nameFor: (id: string | null | undefined) => string;
}) {
  const addNote = useAddWalkthroughNote();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<NoteFormValues>({
    defaultValues: {
      sessionDate: format(new Date(), 'yyyy-MM-dd'),
      notes: '',
      outcome: '',
    },
  });

  const open = !!walkthrough;

  useMemo(() => {
    if (open) {
      reset({
        sessionDate: format(new Date(), 'yyyy-MM-dd'),
        notes: '',
        outcome: '',
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, walkthrough?.id]);

  async function onSubmit(values: NoteFormValues) {
    if (!walkthrough) return;
    try {
      await addNote.mutateAsync({
        id: walkthrough.id,
        dto: {
          sessionDate: new Date(values.sessionDate).toISOString(),
          notes: values.notes.trim(),
          outcome: values.outcome.trim() || null,
        },
      });
      toastSuccess('Session recorded');
      onClose();
    } catch {
      toastError('Could not record the session');
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Record session"
      description={
        walkthrough
          ? `${walkthrough.title} — ${nameFor(walkthrough.builderId)}`
          : undefined
      }
      className="max-w-md"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Field label="Session date" error={errors.sessionDate?.message}>
          <input
            type="date"
            className={inputClass}
            {...register('sessionDate', { required: 'A session date is required' })}
          />
        </Field>
        <Field label="Notes" error={errors.notes?.message}>
          <textarea
            rows={4}
            className={textareaClass}
            placeholder="What was reviewed, what was discussed…"
            {...register('notes', { required: 'Notes are required' })}
          />
        </Field>
        <Field label="Outcome (optional)">
          <textarea
            rows={2}
            className={textareaClass}
            placeholder="Decisions, action items, verdict…"
            {...register('outcome')}
          />
        </Field>
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" isLoading={addNote.isPending}>
            Save session
          </Button>
        </div>
      </form>
    </Modal>
  );
}

function Field({
  label,
  icon,
  error,
  className,
  children,
}: {
  label: string;
  icon?: React.ReactNode;
  error?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={className}>
      <label className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-foreground">
        {icon && <span className="text-muted-foreground">{icon}</span>}
        {label}
      </label>
      {children}
      {error && <p className="mt-1 text-xs text-danger">{error}</p>}
    </div>
  );
}
