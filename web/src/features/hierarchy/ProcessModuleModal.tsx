import { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { AlertCircle } from 'lucide-react';
import { apiErrorMessage } from '@/lib/utils';
import { Button, Input, Modal } from '@/components/ui';
import { UserPicker } from '@/features/common';
import { Field, Select, Textarea } from './form-controls';
import { useProcesses, useSaveModule, useSaveProcess } from './hooks';
import {
  CONTAINER_STATUS_LABELS,
  CONTAINER_STATUS_OPTIONS,
  ContainerStatus,
  type ModuleDto,
  type ProcessDto,
} from './types';

interface FormValues {
  title: string;
  description: string;
  status: ContainerStatus;
  order: number;
  processId: string;
  ownerId: string | null;
}

/** Create/edit a Process or a Module under a project. */
export function ProcessModuleModal({
  open,
  onClose,
  kind,
  projectId,
  process,
  module,
}: {
  open: boolean;
  onClose: () => void;
  kind: 'process' | 'module';
  projectId: string;
  process?: ProcessDto | null;
  module?: ModuleDto | null;
}) {
  const saveProcess = useSaveProcess();
  const saveModule = useSaveModule();
  const processes = useProcesses(kind === 'module' ? projectId : undefined);
  const editing = kind === 'process' ? process : module;
  const save = kind === 'process' ? saveProcess : saveModule;

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors },
  } = useForm<FormValues>({
    defaultValues: {
      title: '',
      description: '',
      status: ContainerStatus.Active,
      order: 0,
      processId: '',
      ownerId: null,
    },
  });

  useEffect(() => {
    if (!open) return;
    reset({
      title: editing?.title ?? '',
      description: editing?.description ?? '',
      status: editing?.status ?? ContainerStatus.Active,
      order: editing?.order ?? 0,
      processId: module?.processId ?? '',
      ownerId: editing?.ownerId ?? null,
    });
  }, [open, editing, module, reset]);

  const onSubmit = handleSubmit((values) => {
    const base = {
      title: values.title,
      description: values.description || null,
      ownerId: values.ownerId || null,
      status: Number(values.status),
      order: Number(values.order),
    };
    if (kind === 'process') {
      saveProcess.mutate(
        { id: process?.id, dto: { projectId, ...base } },
        { onSuccess: onClose },
      );
    } else {
      saveModule.mutate(
        { id: module?.id, dto: { projectId, processId: values.processId, ...base } },
        { onSuccess: onClose },
      );
    }
  });

  const label = kind === 'process' ? 'process' : 'module';

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`${editing ? 'Edit' : 'New'} ${label}`}
      description={
        kind === 'process'
          ? 'A process is a phase or workflow stage inside the project.'
          : 'A module groups related work items under a process.'
      }
    >
      <form onSubmit={onSubmit} className="space-y-4 p-5">
        <Field label="Title" htmlFor="cm-title" required error={errors.title?.message}>
          <Input
            id="cm-title"
            autoFocus
            invalid={!!errors.title}
            {...register('title', { required: 'Title is required' })}
          />
        </Field>

        {kind === 'module' && (
          <Field
            label="Process"
            htmlFor="cm-process"
            required
            error={errors.processId?.message}
          >
            <Select
              id="cm-process"
              {...register('processId', { required: 'Select a process' })}
            >
              <option value="">Select process…</option>
              {(processes.data?.items ?? []).map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title}
                </option>
              ))}
            </Select>
          </Field>
        )}

        <div className="grid grid-cols-2 gap-4">
          <Field label="Status" htmlFor="cm-status">
            <Select id="cm-status" {...register('status')}>
              {CONTAINER_STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {CONTAINER_STATUS_LABELS[s]}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Order" htmlFor="cm-order">
            <Input id="cm-order" type="number" {...register('order', { valueAsNumber: true })} />
          </Field>
        </div>

        <Field label="Owner" htmlFor="cm-owner">
          <Controller
            control={control}
            name="ownerId"
            render={({ field }) => (
              <UserPicker
                value={field.value}
                onChange={field.onChange}
                placeholder="Assign an owner…"
              />
            )}
          />
        </Field>

        <Field label="Description" htmlFor="cm-desc">
          <Textarea id="cm-desc" rows={3} {...register('description')} />
        </Field>

        {save.isError && (
          <div className="flex items-start gap-2 rounded-md bg-danger/10 px-3 py-2 text-sm text-danger">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{apiErrorMessage(save.error, `Failed to save ${label}. Please try again.`)}</span>
          </div>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" isLoading={save.isPending}>
            {editing ? 'Save changes' : `Create ${label}`}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
