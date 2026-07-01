import { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { AlertCircle } from 'lucide-react';
import { Button, Input, Modal } from '@/components/ui';
import { UserPicker, toastError, toastSuccess } from '@/features/common';
import { Field, Select, Textarea } from '@/features/hierarchy/form-controls';
import { useCompanyExists, useSaveCompany } from '@/features/hierarchy/hooks';
import {
  CONTAINER_STATUS_LABELS,
  CONTAINER_STATUS_OPTIONS,
  ContainerStatus,
  type CompanyDto,
} from '@/features/hierarchy/types';

interface FormValues {
  title: string;
  description: string;
  industry: string;
  status: ContainerStatus;
  ownerId: string | null;
}

/** Create/edit a company scoped to a workspace. */
export function CompanyModal({
  open,
  onClose,
  workspaceId,
  company,
}: {
  open: boolean;
  onClose: () => void;
  workspaceId: string;
  company?: CompanyDto | null;
}) {
  const save = useSaveCompany();
  const nameExists = useCompanyExists(workspaceId);
  const {
    register,
    handleSubmit,
    reset,
    control,
    setError,
    formState: { errors },
  } = useForm<FormValues>({
    defaultValues: {
      title: '',
      description: '',
      industry: '',
      status: ContainerStatus.Active,
      ownerId: null,
    },
  });

  useEffect(() => {
    if (!open) return;
    reset({
      title: company?.title ?? '',
      description: company?.description ?? '',
      industry: company?.industry ?? '',
      status: company?.status ?? ContainerStatus.Active,
      ownerId: company?.ownerId ?? null,
    });
  }, [open, company, reset]);

  const onSubmit = handleSubmit((values) => {
    if (nameExists(values.title, company?.id)) {
      setError('title', { message: 'A company with this name already exists.' });
      return;
    }
    save.mutate(
      {
        id: company?.id,
        dto: {
          workspaceId,
          title: values.title,
          description: values.description || null,
          industry: values.industry || null,
          status: Number(values.status),
          ownerId: values.ownerId || null,
        },
      },
      {
        onSuccess: () => {
          toastSuccess(company ? 'Company updated' : 'Company created');
          onClose();
        },
        onError: () => toastError('Failed to save company'),
      },
    );
  });

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={company ? 'Edit company' : 'New company'}
      description="Companies group the projects delivered for a client or business unit."
    >
      <form onSubmit={onSubmit} className="space-y-4 p-5">
        <Field label="Name" htmlFor="co-title" required error={errors.title?.message}>
          <Input
            id="co-title"
            autoFocus
            invalid={!!errors.title}
            {...register('title', { required: 'Name is required' })}
          />
        </Field>

        <div className="grid grid-cols-2 gap-4">
          <Field label="Industry" htmlFor="co-industry">
            <Input id="co-industry" placeholder="e.g. Fintech" {...register('industry')} />
          </Field>
          <Field label="Status" htmlFor="co-status">
            <Select id="co-status" {...register('status')}>
              {CONTAINER_STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {CONTAINER_STATUS_LABELS[s]}
                </option>
              ))}
            </Select>
          </Field>
        </div>

        <Field label="Owner" htmlFor="co-owner">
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

        <Field label="Description" htmlFor="co-desc">
          <Textarea id="co-desc" rows={3} {...register('description')} />
        </Field>

        {save.isError && (
          <div className="flex items-center gap-2 rounded-md bg-danger/10 px-3 py-2 text-sm text-danger">
            <AlertCircle className="h-4 w-4" /> Failed to save company. Please try again.
          </div>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" isLoading={save.isPending}>
            {company ? 'Save changes' : 'Create company'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
