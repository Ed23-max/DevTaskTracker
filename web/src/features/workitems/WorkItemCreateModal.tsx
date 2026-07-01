import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { AlertCircle } from 'lucide-react';
import { Button, Input, Modal } from '@/components/ui';
import { Field, Select, Textarea } from '@/features/hierarchy/form-controls';
import { Combobox } from '@/features/common';
import { useModules, useProjects } from '@/features/hierarchy/hooks';
import { useSaveWorkItem } from './hooks';
import {
  PRIORITY_LABELS,
  PRIORITY_OPTIONS,
  TYPE_LABELS,
  TYPE_OPTIONS,
} from './constants';
import { WorkItemPriority, WorkItemSeverity, WorkItemStatus, WorkItemType } from './types';

interface FormValues {
  title: string;
  type: WorkItemType;
  priority: WorkItemPriority;
  description: string;
  acceptanceCriteria: string;
}

export function WorkItemCreateModal({
  open,
  onClose,
  projectId,
  defaultModuleId,
}: {
  open: boolean;
  onClose: () => void;
  /** When provided the project is fixed; otherwise the user picks one. */
  projectId?: string;
  defaultModuleId?: string;
}) {
  const save = useSaveWorkItem();

  // Project selection (only surfaced when no fixed projectId prop is given).
  const [selectedProject, setSelectedProject] = useState<string | null>(projectId ?? null);
  const [moduleId, setModuleId] = useState<string>(defaultModuleId ?? '');

  const projects = useProjects();
  const modules = useModules(open ? selectedProject ?? undefined : undefined);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    defaultValues: {
      title: '',
      type: WorkItemType.Task,
      priority: WorkItemPriority.Medium,
      description: '',
      acceptanceCriteria: '',
    },
  });

  useEffect(() => {
    if (open) {
      setSelectedProject(projectId ?? null);
      setModuleId(defaultModuleId ?? '');
      reset({
        title: '',
        type: WorkItemType.Task,
        priority: WorkItemPriority.Medium,
        description: '',
        acceptanceCriteria: '',
      });
    }
  }, [open, projectId, defaultModuleId, reset]);

  const projectOptions = useMemo(
    () =>
      (projects.data?.items ?? []).map((p) => ({
        value: p.id,
        label: p.title || 'Untitled project',
        hint: p.key ?? undefined,
      })),
    [projects.data],
  );

  const moduleList = modules.data?.items ?? [];
  const [moduleError, setModuleError] = useState<string | null>(null);

  const onSubmit = handleSubmit((values) => {
    if (!selectedProject) return;
    if (!moduleId) {
      setModuleError('Select a module');
      return;
    }
    save.mutate(
      {
        dto: {
          projectId: selectedProject,
          moduleId,
          title: values.title,
          description: values.description || null,
          acceptanceCriteria: values.acceptanceCriteria || null,
          type: Number(values.type),
          priority: Number(values.priority),
          status: WorkItemStatus.Assigned,
          severity: WorkItemSeverity.None,
          order: 0,
        },
      },
      { onSuccess: onClose },
    );
  });

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="New work item"
      description="Add a task, bug, or feature to a project."
    >
      <form onSubmit={onSubmit} className="space-y-4 p-5">
        {!projectId && (
          <Field label="Project" htmlFor="nwi-project" required>
            <Combobox
              value={selectedProject}
              onChange={(v) => {
                setSelectedProject(v);
                setModuleId('');
                setModuleError(null);
              }}
              options={projectOptions}
              loading={projects.isLoading}
              placeholder="Select a project…"
            />
          </Field>
        )}

        <Field label="Module" htmlFor="nwi-module" required error={moduleError ?? undefined}>
          <Combobox
            value={moduleId || null}
            onChange={(v) => {
              setModuleId(v ?? '');
              setModuleError(null);
            }}
            options={moduleList.map((m) => ({ value: m.id, label: m.title || 'Untitled module' }))}
            loading={modules.isFetching}
            disabled={!selectedProject}
            placeholder={
              !selectedProject
                ? 'Select a project first'
                : moduleList.length
                  ? 'Select a module…'
                  : 'No modules — create one first'
            }
          />
        </Field>

        <Field label="Title" htmlFor="nwi-title" required error={errors.title?.message}>
          <Input
            id="nwi-title"
            autoFocus
            invalid={!!errors.title}
            {...register('title', { required: 'Title is required' })}
          />
        </Field>

        <div className="grid grid-cols-2 gap-4">
          <Field label="Type" htmlFor="nwi-type">
            <Select id="nwi-type" {...register('type')}>
              {TYPE_OPTIONS.map((t) => (
                <option key={t} value={t}>
                  {TYPE_LABELS[t]}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Priority" htmlFor="nwi-priority">
            <Select id="nwi-priority" {...register('priority')}>
              {PRIORITY_OPTIONS.map((p) => (
                <option key={p} value={p}>
                  {PRIORITY_LABELS[p]}
                </option>
              ))}
            </Select>
          </Field>
        </div>

        <Field label="Description" htmlFor="nwi-desc">
          <Textarea id="nwi-desc" rows={3} placeholder="Supports Markdown…" {...register('description')} />
        </Field>

        <Field label="Acceptance Criteria" htmlFor="nwi-ac">
          <Textarea
            id="nwi-ac"
            rows={3}
            placeholder="Given / When / Then… (Markdown)"
            {...register('acceptanceCriteria')}
          />
        </Field>

        {save.isError && (
          <div className="flex items-center gap-2 rounded-md bg-danger/10 px-3 py-2 text-sm text-danger">
            <AlertCircle className="h-4 w-4" /> Failed to create work item. Please try again.
          </div>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" isLoading={save.isPending} disabled={!selectedProject}>
            Create work item
          </Button>
        </div>
      </form>
    </Modal>
  );
}
