import { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { AlertCircle } from 'lucide-react';
import { apiErrorMessage } from '@/lib/utils';
import { Button, Input, Modal } from '@/components/ui';
import { UserPicker } from '@/features/common';
import { Field, Select, Textarea } from './form-controls';
import { useSaveWorkspace } from './hooks';
import {
  CONTAINER_STATUS_LABELS,
  CONTAINER_STATUS_OPTIONS,
  ContainerStatus,
  type WorkspaceDto,
} from './types';

interface FormValues {
  title: string;
  slug: string;
  description: string;
  color: string;
  status: ContainerStatus;
  ownerId: string | null;
}

function slugify(v: string): string {
  return v
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function WorkspaceModal({
  open,
  onClose,
  workspace,
}: {
  open: boolean;
  onClose: () => void;
  workspace?: WorkspaceDto | null;
}) {
  const save = useSaveWorkspace();
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    control,
    formState: { errors },
  } = useForm<FormValues>({
    defaultValues: {
      title: '',
      slug: '',
      description: '',
      color: '#6366f1',
      status: ContainerStatus.Active,
      ownerId: null,
    },
  });

  useEffect(() => {
    if (!open) return;
    reset({
      title: workspace?.title ?? '',
      slug: workspace?.slug ?? '',
      description: workspace?.description ?? '',
      color: workspace?.color ?? '#6366f1',
      status: workspace?.status ?? ContainerStatus.Active,
      ownerId: workspace?.ownerId ?? null,
    });
  }, [open, workspace, reset]);

  const titleValue = watch('title');

  const onSubmit = handleSubmit((values) => {
    save.mutate(
      {
        id: workspace?.id,
        dto: {
          title: values.title,
          slug: values.slug || slugify(values.title),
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
      title={workspace ? 'Edit workspace' : 'New workspace'}
      description="Workspaces group related projects."
    >
      <form onSubmit={onSubmit} className="space-y-4 p-5">
        <Field label="Title" htmlFor="ws-title" required error={errors.title?.message}>
          <Input
            id="ws-title"
            autoFocus
            invalid={!!errors.title}
            {...register('title', { required: 'Title is required' })}
          />
        </Field>

        <div className="grid grid-cols-2 gap-4">
          <Field label="Slug" htmlFor="ws-slug" required error={errors.slug?.message}>
            <Input
              id="ws-slug"
              placeholder={slugify(titleValue) || 'my-workspace'}
              invalid={!!errors.slug}
              {...register('slug', { required: 'Slug is required' })}
            />
            <button
              type="button"
              className="text-xs text-primary hover:underline"
              onClick={() => setValue('slug', slugify(titleValue), { shouldValidate: true })}
            >
              Generate from title
            </button>
          </Field>
          <Field label="Status" htmlFor="ws-status">
            <Select id="ws-status" {...register('status')}>
              {CONTAINER_STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {CONTAINER_STATUS_LABELS[s]}
                </option>
              ))}
            </Select>
          </Field>
        </div>

        <Field label="Color" htmlFor="ws-color">
          <div className="flex items-center gap-3">
            <input
              id="ws-color"
              type="color"
              className="h-10 w-14 cursor-pointer rounded-md border border-border bg-input"
              {...register('color')}
            />
            <span className="text-sm text-muted-foreground">{watch('color')}</span>
          </div>
        </Field>

        <Field label="Owner" htmlFor="ws-owner">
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

        <Field label="Description" htmlFor="ws-desc">
          <Textarea id="ws-desc" rows={3} {...register('description')} />
        </Field>

        {save.isError && (
          <div className="flex items-start gap-2 rounded-md bg-danger/10 px-3 py-2 text-sm text-danger">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{apiErrorMessage(save.error, 'Failed to save workspace. Please try again.')}</span>
          </div>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" isLoading={save.isPending}>
            {workspace ? 'Save changes' : 'Create workspace'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
