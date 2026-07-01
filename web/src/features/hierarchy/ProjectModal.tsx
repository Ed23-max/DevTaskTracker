import { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { AlertCircle } from 'lucide-react';
import { apiErrorMessage } from '@/lib/utils';
import { Button, Input, Modal } from '@/components/ui';
import { UserPicker } from '@/features/common';
import { Field, Select, Textarea } from './form-controls';
import { useSaveProject, useWorkspaces } from './hooks';
import {
  CONTAINER_STATUS_LABELS,
  CONTAINER_STATUS_OPTIONS,
  ContainerStatus,
  type ProjectDto,
} from './types';

interface FormValues {
  title: string;
  key: string;
  workspaceId: string;
  description: string;
  color: string;
  status: ContainerStatus;
  ownerId: string | null;
}

export function ProjectModal({
  open,
  onClose,
  project,
  defaultWorkspaceId,
}: {
  open: boolean;
  onClose: () => void;
  project?: ProjectDto | null;
  defaultWorkspaceId?: string;
}) {
  const save = useSaveProject();
  const workspaces = useWorkspaces();
  const {
    register,
    handleSubmit,
    reset,
    watch,
    control,
    formState: { errors },
  } = useForm<FormValues>({
    defaultValues: {
      title: '',
      key: '',
      workspaceId: '',
      description: '',
      color: '#0ea5e9',
      status: ContainerStatus.Active,
      ownerId: null,
    },
  });

  useEffect(() => {
    if (!open) return;
    reset({
      title: project?.title ?? '',
      key: project?.key ?? '',
      workspaceId: project?.workspaceId ?? defaultWorkspaceId ?? '',
      description: project?.description ?? '',
      color: project?.color ?? '#0ea5e9',
      status: project?.status ?? ContainerStatus.Active,
      ownerId: project?.ownerId ?? null,
    });
  }, [open, project, defaultWorkspaceId, reset]);

  const onSubmit = handleSubmit((values) => {
    save.mutate(
      {
        id: project?.id,
        dto: {
          workspaceId: values.workspaceId,
          title: values.title,
          key: values.key.toUpperCase(),
          description: values.description || null,
          color: values.color || null,
          status: Number(values.status),
          ownerId: values.ownerId || null,
        },
      },
      { onSuccess: onClose },
    );
  });

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={project ? 'Edit project' : 'New project'}
      description="Projects live inside a workspace."
    >
      <form onSubmit={onSubmit} className="space-y-4 p-5">
        <div className="grid grid-cols-3 gap-4">
          <Field
            label="Title"
            htmlFor="pr-title"
            required
            error={errors.title?.message}
            className="col-span-2"
          >
            <Input
              id="pr-title"
              autoFocus
              invalid={!!errors.title}
              {...register('title', { required: 'Title is required' })}
            />
          </Field>
          <Field label="Key" htmlFor="pr-key" required error={errors.key?.message}>
            <Input
              id="pr-key"
              placeholder="DEV"
              className="uppercase"
              invalid={!!errors.key}
              {...register('key', {
                required: 'Required',
                maxLength: { value: 10, message: 'Max 10 chars' },
              })}
            />
          </Field>
        </div>

        <Field
          label="Workspace"
          htmlFor="pr-ws"
          required
          error={errors.workspaceId?.message}
        >
          <Select
            id="pr-ws"
            {...register('workspaceId', { required: 'Select a workspace' })}
          >
            <option value="">Select workspace…</option>
            {(workspaces.data?.items ?? []).map((w) => (
              <option key={w.id} value={w.id}>
                {w.title}
              </option>
            ))}
          </Select>
        </Field>

        <div className="grid grid-cols-2 gap-4">
          <Field label="Status" htmlFor="pr-status">
            <Select id="pr-status" {...register('status')}>
              {CONTAINER_STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {CONTAINER_STATUS_LABELS[s]}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Color" htmlFor="pr-color">
            <div className="flex h-10 items-center gap-3">
              <input
                id="pr-color"
                type="color"
                className="h-10 w-14 cursor-pointer rounded-md border border-border bg-input"
                {...register('color')}
              />
              <span className="text-sm text-muted-foreground">{watch('color')}</span>
            </div>
          </Field>
        </div>

        <Field label="Owner" htmlFor="pr-owner">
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

        <Field label="Description" htmlFor="pr-desc">
          <Textarea id="pr-desc" rows={3} {...register('description')} />
        </Field>

        {save.isError && (
          <div className="flex items-start gap-2 rounded-md bg-danger/10 px-3 py-2 text-sm text-danger">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{apiErrorMessage(save.error, 'Failed to save project. Please try again.')}</span>
          </div>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" isLoading={save.isPending}>
            {project ? 'Save changes' : 'Create project'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
