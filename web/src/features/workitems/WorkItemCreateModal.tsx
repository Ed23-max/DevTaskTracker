import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { AlertCircle } from 'lucide-react';
import { Button, Input, Modal } from '@/components/ui';
import { Field, Select, Textarea } from '@/features/hierarchy/form-controls';
import { useModules } from '@/features/hierarchy/hooks';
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
  moduleId: string;
  type: WorkItemType;
  priority: WorkItemPriority;
  description: string;
}

export function WorkItemCreateModal({
  open,
  onClose,
  projectId,
  defaultModuleId,
}: {
  open: boolean;
  onClose: () => void;
  projectId: string;
  defaultModuleId?: string;
}) {
  const save = useSaveWorkItem();
  const modules = useModules(open ? projectId : undefined);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    defaultValues: {
      title: '',
      moduleId: '',
      type: WorkItemType.Task,
      priority: WorkItemPriority.Medium,
      description: '',
    },
  });

  useEffect(() => {
    if (open) {
      reset({
        title: '',
        moduleId: defaultModuleId ?? '',
        type: WorkItemType.Task,
        priority: WorkItemPriority.Medium,
        description: '',
      });
    }
  }, [open, defaultModuleId, reset]);

  const onSubmit = handleSubmit((values) => {
    save.mutate(
      {
        dto: {
          projectId,
          moduleId: values.moduleId,
          title: values.title,
          description: values.description || null,
          type: Number(values.type),
          priority: Number(values.priority),
          status: WorkItemStatus.Backlog,
          severity: WorkItemSeverity.None,
          order: 0,
        },
      },
      { onSuccess: onClose },
    );
  });

  const moduleList = modules.data?.items ?? [];

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="New work item"
      description="Add a task, bug, or feature to this project."
    >
      <form onSubmit={onSubmit} className="space-y-4 p-5">
        <Field label="Title" htmlFor="nwi-title" required error={errors.title?.message}>
          <Input
            id="nwi-title"
            autoFocus
            invalid={!!errors.title}
            {...register('title', { required: 'Title is required' })}
          />
        </Field>

        <Field label="Module" htmlFor="nwi-module" required error={errors.moduleId?.message}>
          <Select
            id="nwi-module"
            disabled={moduleList.length === 0}
            {...register('moduleId', { required: 'Select a module' })}
          >
            <option value="">
              {moduleList.length ? 'Select module…' : 'No modules — create one first'}
            </option>
            {moduleList.map((m) => (
              <option key={m.id} value={m.id}>
                {m.title}
              </option>
            ))}
          </Select>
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

        {save.isError && (
          <div className="flex items-center gap-2 rounded-md bg-danger/10 px-3 py-2 text-sm text-danger">
            <AlertCircle className="h-4 w-4" /> Failed to create work item. Please try again.
          </div>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" isLoading={save.isPending}>
            Create work item
          </Button>
        </div>
      </form>
    </Modal>
  );
}
