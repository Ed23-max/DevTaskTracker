import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { FileStack, FilePlus2, Plus, Rocket, Save, Trash2 } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import {
  Badge,
  Button,
  Card,
  CardContent,
  EmptyState,
  Input,
  Modal,
  Spinner,
} from '@/components/ui';
import { Combobox, toastError, toastSuccess } from '@/features/common';
import { useAuth } from '@/features/auth/auth-context';
import { Field, extractApiError } from '@/features/settings/controls';
import { cn } from '@/lib/utils';
import { TemplateTree } from './TemplateTree';
import {
  useCreateFromProcess,
  useDeleteTemplate,
  useInstantiateTemplate,
  useProcessesLite,
  useProjectsLite,
  useSaveTemplate,
  useTemplates,
} from './api';
import { TemplatesPermissions } from './permissions';
import type { ProcessTemplateDto } from './types';

export function TemplatesPage() {
  const { hasPermission } = useAuth();
  const canView = hasPermission(TemplatesPermissions.Default);
  const canCreate = hasPermission(TemplatesPermissions.Create);
  const canUpdate = hasPermission(TemplatesPermissions.Update);
  const canDelete = hasPermission(TemplatesPermissions.Delete);
  const canInstantiate = hasPermission(TemplatesPermissions.Instantiate);

  const [filter, setFilter] = useState('');
  const templates = useTemplates(filter);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [modal, setModal] = useState<'save-from-process' | 'create' | null>(null);
  const [editing, setEditing] = useState<ProcessTemplateDto | null>(null);
  const [instantiating, setInstantiating] = useState<ProcessTemplateDto | null>(null);
  const [pendingDelete, setPendingDelete] = useState<ProcessTemplateDto | null>(null);

  const items = useMemo(() => templates.data?.items ?? [], [templates.data]);
  const selected = items.find((t) => t.id === selectedId) ?? null;

  useEffect(() => {
    if (!selectedId && items.length > 0) setSelectedId(items[0].id);
    if (selectedId && !items.some((t) => t.id === selectedId)) {
      setSelectedId(items[0]?.id ?? null);
    }
  }, [items, selectedId]);

  if (!canView) {
    return (
      <div>
        <PageHeader title="Process Templates" />
        <Card>
          <CardContent className="p-0">
            <EmptyState
              icon={FileStack}
              title="Access denied"
              description="You do not have permission to view process templates."
              className="border-0"
            />
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="Process Templates"
        description="Save a process with its task/subtask breakdown and reuse it on new projects."
        actions={
          <div className="flex flex-wrap gap-2">
            {canCreate && (
              <Button variant="outline" onClick={() => setModal('save-from-process')}>
                <Save className="h-4 w-4" /> Save process as template
              </Button>
            )}
            {canCreate && (
              <Button onClick={() => setModal('create')}>
                <Plus className="h-4 w-4" /> New template
              </Button>
            )}
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[320px_1fr]">
        {/* Template list */}
        <div className="space-y-3">
          <Input
            placeholder="Search templates…"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          />
          {templates.isLoading ? (
            <div className="flex justify-center py-10">
              <Spinner className="h-5 w-5 text-primary" />
            </div>
          ) : templates.isError ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              {extractApiError(templates.error, 'Could not load templates.')}
            </p>
          ) : items.length === 0 ? (
            <EmptyState
              icon={FileStack}
              title="No templates"
              description="Save a process as a template to reuse its breakdown."
            />
          ) : (
            <div className="space-y-1.5">
              {items.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setSelectedId(t.id)}
                  className={cn(
                    'flex w-full items-center justify-between gap-2 rounded-lg border px-3 py-2.5 text-left transition-colors',
                    selectedId === t.id
                      ? 'border-primary bg-primary/5'
                      : 'border-border hover:bg-surface-hover',
                  )}
                >
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium text-foreground">
                      {t.name}
                    </span>
                    <span className="pt-1 text-xs text-muted-foreground">
                      {t.itemCount} item{t.itemCount === 1 ? '' : 's'}
                    </span>
                  </span>
                  {canDelete && (
                    <Trash2
                      className="h-4 w-4 shrink-0 text-muted-foreground hover:text-danger"
                      onClick={(e) => {
                        e.stopPropagation();
                        setPendingDelete(t);
                      }}
                    />
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Detail / preview */}
        <Card>
          <CardContent className="p-5">
            {selected ? (
              <>
                <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <FileStack className="h-5 w-5 text-primary" />
                      <h3 className="text-base font-semibold text-foreground">{selected.name}</h3>
                      <Badge variant="outline">{selected.itemCount} items</Badge>
                    </div>
                    {selected.description && (
                      <p className="mt-1.5 text-sm text-muted-foreground">{selected.description}</p>
                    )}
                  </div>
                  <div className="flex gap-2">
                    {canUpdate && (
                      <Button size="sm" variant="outline" onClick={() => setEditing(selected)}>
                        Edit
                      </Button>
                    )}
                    {canInstantiate && (
                      <Button size="sm" onClick={() => setInstantiating(selected)}>
                        <Rocket className="h-4 w-4" /> Instantiate onto project
                      </Button>
                    )}
                  </div>
                </div>
                <div className="rounded-lg border border-border p-4">
                  <TemplateTree items={selected.items} />
                </div>
              </>
            ) : (
              <EmptyState
                icon={FileStack}
                title="Select a template"
                description="Pick a template to preview its module → task → subtask breakdown."
              />
            )}
          </CardContent>
        </Card>
      </div>

      {modal === 'save-from-process' && (
        <SaveFromProcessModal onClose={() => setModal(null)} onSaved={setSelectedId} />
      )}
      {modal === 'create' && (
        <TemplateMetadataModal onClose={() => setModal(null)} onSaved={setSelectedId} />
      )}
      {editing && (
        <TemplateMetadataModal
          template={editing}
          onClose={() => setEditing(null)}
          onSaved={setSelectedId}
        />
      )}
      {instantiating && (
        <InstantiateModal template={instantiating} onClose={() => setInstantiating(null)} />
      )}
      {pendingDelete && (
        <DeleteTemplateModal template={pendingDelete} onClose={() => setPendingDelete(null)} />
      )}
    </div>
  );
}

// --- Save-from-process -------------------------------------------------------

function SaveFromProcessModal({
  onClose,
  onSaved,
}: {
  onClose: () => void;
  onSaved: (id: string) => void;
}) {
  const create = useCreateFromProcess();
  const projects = useProjectsLite();
  const [projectId, setProjectId] = useState<string | null>(null);
  const [processId, setProcessId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const processes = useProcessesLite(projectId);

  const projectOptions = (projects.data?.items ?? []).map((p) => ({
    value: p.id,
    label: p.title ?? 'Untitled',
    hint: p.key ?? undefined,
  }));
  const processOptions = (processes.data?.items ?? []).map((p) => ({
    value: p.id,
    label: p.title ?? 'Untitled',
  }));

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!processId || !name.trim()) return;
    create.mutate(
      { processId, name: name.trim() },
      {
        onSuccess: (tpl) => {
          toastSuccess('Template saved', `${tpl.name} · ${tpl.itemCount} items captured`);
          onSaved(tpl.id);
          onClose();
        },
        onError: (error) => toastError('Could not save template', extractApiError(error)),
      },
    );
  }

  return (
    <Modal open onClose={onClose} title="Save process as template">
      <form onSubmit={onSubmit} className="space-y-4 p-5">
        <p className="text-sm text-muted-foreground">
          Snapshot a process together with its modules and task/subtask breakdown into a reusable
          template.
        </p>
        <Field label="Project" htmlFor="tpl-project" required>
          <Combobox
            value={projectId}
            onChange={(v) => {
              setProjectId(v);
              setProcessId(null);
            }}
            options={projectOptions}
            loading={projects.isLoading}
            placeholder="Select a project…"
          />
        </Field>
        <Field label="Process" htmlFor="tpl-process" required>
          <Combobox
            value={processId}
            onChange={setProcessId}
            options={processOptions}
            loading={processes.isFetching}
            disabled={!projectId}
            placeholder={projectId ? 'Select a process…' : 'Select a project first'}
          />
        </Field>
        <Field label="Template name" htmlFor="tpl-name" required>
          <Input
            id="tpl-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Standard Feature Build"
            maxLength={256}
          />
        </Field>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            isLoading={create.isPending}
            disabled={!processId || !name.trim()}
          >
            <FilePlus2 className="h-4 w-4" /> Save template
          </Button>
        </div>
      </form>
    </Modal>
  );
}

// --- Create / edit metadata --------------------------------------------------

function TemplateMetadataModal({
  template,
  onClose,
  onSaved,
}: {
  template?: ProcessTemplateDto;
  onClose: () => void;
  onSaved: (id: string) => void;
}) {
  const save = useSaveTemplate();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<{ name: string; description: string }>({
    defaultValues: {
      name: template?.name ?? '',
      description: template?.description ?? '',
    },
  });

  const onSubmit = handleSubmit((values) => {
    save.mutate(
      {
        id: template?.id,
        dto: {
          name: values.name.trim(),
          description: values.description.trim() || null,
          sourceProjectId: template?.sourceProjectId ?? null,
          ownerId: template?.ownerId ?? null,
        },
      },
      {
        onSuccess: (tpl) => {
          toastSuccess(template ? 'Template updated' : 'Template created', tpl.name);
          onSaved(tpl.id);
          onClose();
        },
        onError: (error) => toastError('Could not save template', extractApiError(error)),
      },
    );
  });

  return (
    <Modal open onClose={onClose} title={template ? 'Edit template' : 'New template'}>
      <form onSubmit={onSubmit} className="space-y-4 p-5">
        <Field label="Name" htmlFor="meta-name" required error={errors.name?.message}>
          <Input
            id="meta-name"
            autoFocus
            {...register('name', {
              required: 'Enter a template name',
              maxLength: { value: 256, message: '256 characters maximum' },
            })}
            placeholder="e.g. Standard Feature Build"
          />
        </Field>
        <Field label="Description" htmlFor="meta-desc">
          <textarea
            id="meta-desc"
            {...register('description')}
            rows={3}
            className="flex w-full rounded-md border border-border bg-input px-3 py-2 text-sm text-foreground shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
            placeholder="What is this template for?"
          />
        </Field>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" isLoading={save.isPending}>
            {template ? 'Save changes' : 'Create template'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

// --- Instantiate -------------------------------------------------------------

function InstantiateModal({
  template,
  onClose,
}: {
  template: ProcessTemplateDto;
  onClose: () => void;
}) {
  const instantiate = useInstantiateTemplate();
  const projects = useProjectsLite();
  const [projectId, setProjectId] = useState<string | null>(null);

  const projectOptions = (projects.data?.items ?? []).map((p) => ({
    value: p.id,
    label: p.title ?? 'Untitled',
    hint: p.key ?? undefined,
  }));

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!projectId) return;
    instantiate.mutate(
      { templateId: template.id, projectId },
      {
        onSuccess: (res) => {
          toastSuccess(
            'Template instantiated',
            `${res.moduleCount} modules · ${res.workItemCount} work items created`,
          );
          onClose();
        },
        onError: (error) => toastError('Could not instantiate template', extractApiError(error)),
      },
    );
  }

  return (
    <Modal open onClose={onClose} title="Instantiate onto project">
      <form onSubmit={onSubmit} className="space-y-4 p-5">
        <p className="text-sm text-muted-foreground">
          Deep-copies <span className="font-medium text-foreground">{template.name}</span> onto the
          selected project — a new process, its modules and work items are created with reset status,
          assignees and dates.
        </p>
        <Field label="Target project" htmlFor="inst-project" required>
          <Combobox
            value={projectId}
            onChange={setProjectId}
            options={projectOptions}
            loading={projects.isLoading}
            placeholder="Select a project…"
          />
        </Field>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" isLoading={instantiate.isPending} disabled={!projectId}>
            <Rocket className="h-4 w-4" /> Instantiate
          </Button>
        </div>
      </form>
    </Modal>
  );
}

// --- Delete ------------------------------------------------------------------

function DeleteTemplateModal({
  template,
  onClose,
}: {
  template: ProcessTemplateDto;
  onClose: () => void;
}) {
  const del = useDeleteTemplate();
  function onConfirm() {
    del.mutate(template.id, {
      onSuccess: () => {
        toastSuccess('Template deleted', template.name);
        onClose();
      },
      onError: (error) => toastError('Could not delete template', extractApiError(error)),
    });
  }
  return (
    <Modal open onClose={onClose} title="Delete template">
      <div className="space-y-4 p-5">
        <p className="text-sm text-muted-foreground">
          Delete the template <span className="font-medium text-foreground">{template.name}</span>?
          This removes the saved breakdown. Projects already created from it are unaffected. This
          cannot be undone.
        </p>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="danger" onClick={onConfirm} isLoading={del.isPending}>
            <Trash2 className="h-4 w-4" /> Delete template
          </Button>
        </div>
      </div>
    </Modal>
  );
}
