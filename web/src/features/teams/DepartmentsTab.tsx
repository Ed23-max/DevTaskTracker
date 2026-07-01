import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Building2, Plus, Trash2 } from 'lucide-react';
import {
  Button,
  Card,
  CardContent,
  Input,
  Modal,
} from '@/components/ui';
import { useApi } from '@/lib/useApi';
import { useAuth } from '@/features/auth';
import { AsyncSection } from './AsyncSection';
import type {
  CreateUpdateDepartmentDto,
  DepartmentDto,
  PagedResult,
} from './types';

interface DeptForm {
  title: string;
  description: string;
  parentDepartmentId: string;
}

export function DepartmentsTab() {
  const api = useApi();
  const queryClient = useQueryClient();
  const { hasPermission } = useAuth();
  const canCreate = hasPermission('DevTracker.Organization.Departments.Create');
  const canDelete = hasPermission('DevTracker.Organization.Departments.Delete');
  const [open, setOpen] = useState(false);

  const query = useQuery({
    queryKey: ['departments'],
    queryFn: () =>
      api.get<PagedResult<DepartmentDto>>('/app/department', {
        params: { MaxResultCount: 100, Sorting: 'title' },
      }),
  });

  const departments = query.data?.items ?? [];

  const { register, handleSubmit, reset, formState } = useForm<DeptForm>({
    defaultValues: { title: '', description: '', parentDepartmentId: '' },
  });

  const createMutation = useMutation({
    mutationFn: (values: DeptForm) => {
      const body: CreateUpdateDepartmentDto = {
        title: values.title.trim(),
        description: values.description.trim() || null,
        parentDepartmentId: values.parentDepartmentId || null,
      };
      return api.post<DepartmentDto>('/app/department', body);
    },
    onSuccess: () => {
      setOpen(false);
      reset();
      queryClient.invalidateQueries({ queryKey: ['departments'] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/app/department/${id}`),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ['departments'] }),
  });

  const nameById = new Map(departments.map((d) => [d.id, d.title ?? '—']));

  return (
    <div className="space-y-4">
      {canCreate && (
        <div className="flex justify-end">
          <Button size="sm" onClick={() => setOpen(true)}>
            <Plus className="h-4 w-4" /> New department
          </Button>
        </div>
      )}

      <AsyncSection
        isLoading={query.isLoading}
        isError={query.isError}
        isEmpty={departments.length === 0}
        onRetry={() => query.refetch()}
        emptyIcon={Building2}
        emptyTitle="No departments yet"
        emptyDescription="Group teams under departments to organize your org structure."
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {departments.map((dept) => (
            <Card key={dept.id}>
              <CardContent className="flex items-start justify-between gap-3 p-4">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <Building2 className="h-4 w-4 shrink-0 text-primary" />
                    <h3 className="truncate font-semibold text-foreground">
                      {dept.title ?? 'Untitled'}
                    </h3>
                  </div>
                  {dept.description && (
                    <p className="mt-1 text-sm text-muted-foreground">
                      {dept.description}
                    </p>
                  )}
                  {dept.parentDepartmentId && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      Parent: {nameById.get(dept.parentDepartmentId) ?? '—'}
                    </p>
                  )}
                </div>
                {canDelete && (
                  <button
                    aria-label="Delete department"
                    onClick={() => deleteMutation.mutate(dept.id)}
                    disabled={deleteMutation.isPending}
                    className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-danger/10 hover:text-danger disabled:opacity-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </AsyncSection>

      <Modal open={open} onClose={() => setOpen(false)} title="New department">
        <form
          onSubmit={handleSubmit((values) => createMutation.mutate(values))}
          className="space-y-4 p-5"
        >
          <div>
            <label className="mb-1.5 block text-sm font-medium text-foreground">
              Title
            </label>
            <Input
              invalid={!!formState.errors.title}
              placeholder="e.g. Engineering"
              {...register('title', { required: true })}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-foreground">
              Description
            </label>
            <Input placeholder="Optional" {...register('description')} />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-foreground">
              Parent department
            </label>
            <select
              className="h-10 w-full appearance-none rounded-md border border-border bg-input px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
              {...register('parentDepartmentId')}
            >
              <option value="">None</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.title ?? 'Untitled'}
                </option>
              ))}
            </select>
          </div>
          {createMutation.isError && (
            <p className="text-sm text-danger">Could not create department.</p>
          )}
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" isLoading={createMutation.isPending}>
              Create
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
