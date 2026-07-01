import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Copy, Plus, Shield, Trash2 } from 'lucide-react';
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
import { toastError, toastSuccess } from '@/features/common';
import { useAuth } from '@/features/auth/auth-context';
import { cn } from '@/lib/utils';
import { Field, extractApiError } from '@/features/settings/controls';
import { PermissionTree } from './PermissionTree';
import {
  useCloneRole,
  useCreateCustomRole,
  useDeleteCustomRole,
  useRoles,
} from './hooks';
import type { IdentityRoleDto } from './types';

export function RolesTab() {
  const { hasPermission } = useAuth();
  const canCreate = hasPermission('DevTracker.Access.CustomRoles.Create');
  const canClone = hasPermission('DevTracker.Access.CustomRoles.Clone');
  const canDelete = hasPermission('DevTracker.Access.CustomRoles.Delete');
  const canManagePermissions = hasPermission('DevTracker.Access.ManagePermissions');

  const roles = useRoles();
  const [selected, setSelected] = useState<IdentityRoleDto | null>(null);
  const [modal, setModal] = useState<'create' | 'clone' | null>(null);
  const [pendingDelete, setPendingDelete] = useState<IdentityRoleDto | null>(null);

  const items = roles.data?.items ?? [];

  useEffect(() => {
    if (!selected && items.length > 0) setSelected(items[0]);
    // keep selection in sync if the role list changed underneath us
    if (selected && !items.some((r) => r.id === selected.id)) {
      setSelected(items[0] ?? null);
    }
  }, [items, selected]);

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-[300px_1fr]">
      {/* Roles list */}
      <div className="space-y-3">
        <div className="flex flex-wrap gap-2">
          {canCreate && (
            <Button size="sm" onClick={() => setModal('create')}>
              <Plus className="h-4 w-4" /> New role
            </Button>
          )}
          {canClone && (
            <Button size="sm" variant="outline" onClick={() => setModal('clone')}>
              <Copy className="h-4 w-4" /> Clone
            </Button>
          )}
        </div>

        {roles.isLoading ? (
          <div className="flex justify-center py-10">
            <Spinner className="h-5 w-5 text-primary" />
          </div>
        ) : roles.isError ? (
          <p className="py-6 text-center text-sm text-muted-foreground">
            {extractApiError(roles.error, 'Could not load roles.')}
          </p>
        ) : items.length === 0 ? (
          <EmptyState icon={Shield} title="No roles" description="Create a custom role to begin." />
        ) : (
          <div className="space-y-1.5">
            {items.map((role) => (
              <button
                key={role.id}
                onClick={() => setSelected(role)}
                className={cn(
                  'flex w-full items-center justify-between gap-2 rounded-lg border px-3 py-2.5 text-left transition-colors',
                  selected?.id === role.id
                    ? 'border-primary bg-primary/5'
                    : 'border-border hover:bg-surface-hover',
                )}
              >
                <span className="min-w-0">
                  <span className="block truncate text-sm font-medium text-foreground">
                    {role.name}
                  </span>
                  <span className="flex items-center gap-1.5 pt-1">
                    {role.isStatic && <Badge variant="outline">Built-in</Badge>}
                    {role.isDefault && <Badge variant="primary">Default</Badge>}
                    {role.isPublic && <Badge>Public</Badge>}
                  </span>
                </span>
                {canDelete && !role.isStatic && (
                  <Trash2
                    className="h-4 w-4 shrink-0 text-muted-foreground hover:text-danger"
                    onClick={(e) => {
                      e.stopPropagation();
                      setPendingDelete(role);
                    }}
                  />
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Permission editor */}
      <Card>
        <CardContent className="p-5">
          {selected ? (
            <>
              <div className="mb-4 flex items-center gap-2">
                <Shield className="h-5 w-5 text-primary" />
                <h3 className="text-base font-semibold text-foreground">{selected.name}</h3>
                {!canManagePermissions && (
                  <Badge variant="outline">Read-only</Badge>
                )}
              </div>
              <PermissionTree
                key={selected.id}
                roleName={selected.name ?? ''}
                canEdit={canManagePermissions}
              />
            </>
          ) : (
            <EmptyState
              icon={Shield}
              title="Select a role"
              description="Pick a role to view and edit its granted permissions."
            />
          )}
        </CardContent>
      </Card>

      {modal === 'create' && (
        <CreateRoleModal onClose={() => setModal(null)} onCreated={setSelected} />
      )}
      {modal === 'clone' && (
        <CloneRoleModal
          roles={items}
          onClose={() => setModal(null)}
          onCreated={setSelected}
        />
      )}
      {pendingDelete && (
        <DeleteRoleModal role={pendingDelete} onClose={() => setPendingDelete(null)} />
      )}
    </div>
  );
}

function CreateRoleModal({
  onClose,
  onCreated,
}: {
  onClose: () => void;
  onCreated: (role: IdentityRoleDto) => void;
}) {
  const create = useCreateCustomRole();
  const { register, handleSubmit, formState: { errors } } = useForm<{ name: string }>({
    defaultValues: { name: '' },
  });
  const onSubmit = handleSubmit((values) => {
    create.mutate(values.name.trim(), {
      onSuccess: (role) => {
        toastSuccess('Role created', role.name ?? undefined);
        onCreated(role);
        onClose();
      },
      onError: (error) => toastError('Could not create role', extractApiError(error)),
    });
  });
  return (
    <Modal open onClose={onClose} title="New custom role">
      <form onSubmit={onSubmit} className="space-y-4 p-5">
        <Field label="Role name" htmlFor="role-name" required error={errors.name?.message}>
          <Input
            id="role-name"
            autoFocus
            {...register('name', {
              required: 'Enter a role name',
              maxLength: { value: 128, message: '128 characters maximum' },
            })}
            placeholder="e.g. Release Manager"
          />
        </Field>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" isLoading={create.isPending}>
            Create role
          </Button>
        </div>
      </form>
    </Modal>
  );
}

function CloneRoleModal({
  roles,
  onClose,
  onCreated,
}: {
  roles: IdentityRoleDto[];
  onClose: () => void;
  onCreated: (role: IdentityRoleDto) => void;
}) {
  const clone = useCloneRole();
  const { register, handleSubmit, formState: { errors } } = useForm<{
    sourceName: string;
    newName: string;
  }>({ defaultValues: { sourceName: roles[0]?.name ?? '', newName: '' } });

  const onSubmit = handleSubmit((values) => {
    clone.mutate(
      { sourceName: values.sourceName, newName: values.newName.trim() },
      {
        onSuccess: (role) => {
          toastSuccess('Role cloned', role.name ?? undefined);
          onCreated(role);
          onClose();
        },
        onError: (error) => toastError('Could not clone role', extractApiError(error)),
      },
    );
  });

  return (
    <Modal open onClose={onClose} title="Clone role">
      <form onSubmit={onSubmit} className="space-y-4 p-5">
        <Field label="Copy permissions from" htmlFor="clone-source" required>
          <select
            id="clone-source"
            className="flex h-10 w-full rounded-md border border-border bg-input px-3 py-2 pr-8 text-sm text-foreground shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
            {...register('sourceName', { required: true })}
          >
            {roles.map((r) => (
              <option key={r.id} value={r.name ?? ''}>
                {r.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="New role name" htmlFor="clone-name" required error={errors.newName?.message}>
          <Input
            id="clone-name"
            {...register('newName', {
              required: 'Enter a name for the new role',
              maxLength: { value: 128, message: '128 characters maximum' },
            })}
            placeholder="e.g. Release Manager (EU)"
          />
        </Field>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" isLoading={clone.isPending}>
            Clone role
          </Button>
        </div>
      </form>
    </Modal>
  );
}

function DeleteRoleModal({
  role,
  onClose,
}: {
  role: IdentityRoleDto;
  onClose: () => void;
}) {
  const del = useDeleteCustomRole();
  function onConfirm() {
    del.mutate(role.name ?? '', {
      onSuccess: () => {
        toastSuccess('Role deleted', role.name ?? undefined);
        onClose();
      },
      onError: (error) => toastError('Could not delete role', extractApiError(error)),
    });
  }
  return (
    <Modal open onClose={onClose} title="Delete role">
      <div className="space-y-4 p-5">
        <p className="text-sm text-muted-foreground">
          Delete the role <span className="font-medium text-foreground">{role.name}</span>?
          Users assigned to it will lose the permissions it granted. This cannot be undone.
        </p>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="danger" onClick={onConfirm} isLoading={del.isPending}>
            <Trash2 className="h-4 w-4" /> Delete role
          </Button>
        </div>
      </div>
    </Modal>
  );
}
