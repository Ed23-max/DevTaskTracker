import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Search, ShieldCheck, UserCog, UserPlus } from 'lucide-react';
import {
  Avatar,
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
import { Field, Toggle, extractApiError } from '@/features/settings/controls';
import {
  useCreateUser,
  useRoles,
  useUpdateUserRoles,
  useUserRoles,
  useUsers,
} from './hooks';
import type { IdentityUserDto } from './types';

export function UsersTab() {
  const { hasPermission } = useAuth();
  const canManage = hasPermission('DevTracker.Access.ManageUsers');
  const [search, setSearch] = useState('');
  const [debounced, setDebounced] = useState('');
  const [editing, setEditing] = useState<IdentityUserDto | null>(null);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    const t = window.setTimeout(() => setDebounced(search), 300);
    return () => window.clearTimeout(t);
  }, [search]);

  const users = useUsers(debounced);
  const items = users.data?.items ?? [];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="max-w-sm flex-1">
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            leftIcon={<Search className="h-4 w-4" />}
            placeholder="Search users…"
          />
        </div>
        {canManage && (
          <Button onClick={() => setCreating(true)}>
            <UserPlus className="h-4 w-4" /> New user
          </Button>
        )}
      </div>

      <Card>
        <CardContent className="p-0">
          {users.isLoading ? (
            <div className="flex justify-center py-16">
              <Spinner className="h-6 w-6 text-primary" />
            </div>
          ) : users.isError ? (
            <p className="py-10 text-center text-sm text-muted-foreground">
              {extractApiError(users.error, 'Could not load users.')}
            </p>
          ) : items.length === 0 ? (
            <EmptyState icon={UserCog} title="No users found" />
          ) : (
            <div className="divide-y divide-border">
              {items.map((u) => {
                const displayName =
                  [u.name, u.surname].filter(Boolean).join(' ') || u.userName || u.email || u.id;
                const row = (
                  <>
                    <Avatar name={displayName} size="sm" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <p className="truncate text-sm font-medium text-foreground">
                          {displayName}
                        </p>
                        {!u.isActive && <Badge variant="outline">Inactive</Badge>}
                      </div>
                      <p className="truncate text-xs text-muted-foreground">
                        {u.email || u.userName}
                      </p>
                    </div>
                  </>
                );
                return canManage ? (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => setEditing(u)}
                    className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-surface-hover"
                  >
                    {row}
                    <span className="flex shrink-0 items-center gap-1.5 text-xs font-medium text-primary">
                      <ShieldCheck className="h-4 w-4" /> Roles
                    </span>
                  </button>
                ) : (
                  <div key={u.id} className="flex items-center gap-3 px-4 py-3">
                    {row}
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {editing && <UserRolesModal user={editing} onClose={() => setEditing(null)} />}
      {creating && <CreateUserModal onClose={() => setCreating(false)} />}
    </div>
  );
}

interface CreateUserForm {
  userName: string;
  email: string;
  name: string;
  surname: string;
  password: string;
  phoneNumber: string;
}

function CreateUserModal({ onClose }: { onClose: () => void }) {
  const roles = useRoles();
  const create = useCreateUser();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateUserForm>({
    defaultValues: {
      userName: '',
      email: '',
      name: '',
      surname: '',
      password: '',
      phoneNumber: '',
    },
  });

  const [isActive, setIsActive] = useState(true);
  const [selectedRoles, setSelectedRoles] = useState<Set<string>>(new Set());

  const allRoles = roles.data?.items ?? [];

  function toggleRole(name: string, next: boolean) {
    setSelectedRoles((prev) => {
      const set = new Set(prev);
      if (next) set.add(name);
      else set.delete(name);
      return set;
    });
  }

  const onSubmit = handleSubmit((values) => {
    create.mutate(
      {
        userName: values.userName.trim(),
        email: values.email.trim(),
        password: values.password,
        name: values.name.trim() || null,
        surname: values.surname.trim() || null,
        phoneNumber: values.phoneNumber.trim() || null,
        isActive,
        lockoutEnabled: true,
        roleNames: Array.from(selectedRoles),
      },
      {
        onSuccess: (user) => {
          toastSuccess(
            'User created',
            [user.name, user.surname].filter(Boolean).join(' ') || user.userName || undefined,
          );
          onClose();
        },
        onError: (error) => toastError('Could not create user', extractApiError(error)),
      },
    );
  });

  return (
    <Modal
      open
      onClose={onClose}
      title="New user"
      description="Create an account and assign roles."
    >
      <form onSubmit={onSubmit} className="space-y-4 p-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="First name" htmlFor="cu-name" error={errors.name?.message}>
            <Input id="cu-name" autoFocus {...register('name', {
              maxLength: { value: 64, message: '64 characters maximum' },
            })} placeholder="Ada" />
          </Field>
          <Field label="Surname" htmlFor="cu-surname" error={errors.surname?.message}>
            <Input id="cu-surname" {...register('surname', {
              maxLength: { value: 64, message: '64 characters maximum' },
            })} placeholder="Lovelace" />
          </Field>
        </div>

        <Field label="Username" htmlFor="cu-username" required error={errors.userName?.message}>
          <Input
            id="cu-username"
            {...register('userName', {
              required: 'Enter a username',
              maxLength: { value: 256, message: '256 characters maximum' },
            })}
            placeholder="ada.lovelace"
          />
        </Field>

        <Field label="Email" htmlFor="cu-email" required error={errors.email?.message}>
          <Input
            id="cu-email"
            type="email"
            {...register('email', {
              required: 'Enter an email address',
              maxLength: { value: 256, message: '256 characters maximum' },
              pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Enter a valid email' },
            })}
            placeholder="ada@example.com"
          />
        </Field>

        <Field label="Password" htmlFor="cu-password" required error={errors.password?.message}>
          <Input
            id="cu-password"
            type="password"
            autoComplete="new-password"
            {...register('password', {
              required: 'Enter a password',
              maxLength: { value: 128, message: '128 characters maximum' },
            })}
            placeholder="••••••••"
          />
        </Field>

        <Field label="Phone number" htmlFor="cu-phone" error={errors.phoneNumber?.message}>
          <Input
            id="cu-phone"
            {...register('phoneNumber', {
              maxLength: { value: 16, message: '16 characters maximum' },
            })}
            placeholder="Optional"
          />
        </Field>

        <div className="flex items-center justify-between rounded-md border border-border px-3 py-2.5">
          <div>
            <p className="text-sm font-medium text-foreground">Active</p>
            <p className="text-xs text-muted-foreground">Allow this user to sign in.</p>
          </div>
          <Toggle checked={isActive} onChange={setIsActive} label="Active" />
        </div>

        <Field label="Roles">
          {roles.isLoading ? (
            <div className="flex justify-center py-4">
              <Spinner className="h-5 w-5 text-primary" />
            </div>
          ) : allRoles.length === 0 ? (
            <p className="text-sm text-muted-foreground">No roles available.</p>
          ) : (
            <div className="max-h-44 space-y-1 overflow-y-auto scrollbar-thin rounded-md border border-border p-1">
              {allRoles.map((r) => {
                const name = r.name ?? '';
                return (
                  <label
                    key={r.id}
                    className="flex cursor-pointer items-center gap-2.5 rounded-md px-3 py-2 text-sm transition-colors hover:bg-surface-hover"
                  >
                    <input
                      type="checkbox"
                      className="h-4 w-4 rounded border-border accent-primary"
                      checked={selectedRoles.has(name)}
                      onChange={(e) => toggleRole(name, e.target.checked)}
                    />
                    <span className="text-foreground">{r.name}</span>
                    {r.isStatic && <Badge variant="outline">Built-in</Badge>}
                  </label>
                );
              })}
            </div>
          )}
        </Field>

        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" isLoading={create.isPending}>
            <UserPlus className="h-4 w-4" /> Create user
          </Button>
        </div>
      </form>
    </Modal>
  );
}

function UserRolesModal({
  user,
  onClose,
}: {
  user: IdentityUserDto;
  onClose: () => void;
}) {
  const roles = useRoles();
  const current = useUserRoles(user.id);
  const update = useUpdateUserRoles(user.id);
  const [selected, setSelected] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (current.data) {
      setSelected(new Set(current.data.items.map((r) => r.name ?? '').filter(Boolean)));
    }
  }, [current.data]);

  const allRoles = roles.data?.items ?? [];
  const loading = roles.isLoading || current.isLoading;

  const displayName = useMemo(
    () => [user.name, user.surname].filter(Boolean).join(' ') || user.userName || user.email,
    [user],
  );

  function toggle(name: string, next: boolean) {
    setSelected((prev) => {
      const set = new Set(prev);
      if (next) set.add(name);
      else set.delete(name);
      return set;
    });
  }

  function onSave() {
    update.mutate(Array.from(selected), {
      onSuccess: () => {
        toastSuccess('Roles updated', displayName ?? undefined);
        onClose();
      },
      onError: (error) => toastError('Could not update roles', extractApiError(error)),
    });
  }

  return (
    <Modal open onClose={onClose} title="Manage roles" description={displayName ?? undefined}>
      <div className="space-y-4 p-5">
        {loading ? (
          <div className="flex justify-center py-8">
            <Spinner className="h-5 w-5 text-primary" />
          </div>
        ) : allRoles.length === 0 ? (
          <p className="text-sm text-muted-foreground">No roles available.</p>
        ) : (
          <div className="max-h-72 space-y-1 overflow-y-auto scrollbar-thin">
            {allRoles.map((r) => {
              const name = r.name ?? '';
              return (
                <label
                  key={r.id}
                  className="flex cursor-pointer items-center gap-2.5 rounded-md px-3 py-2 text-sm transition-colors hover:bg-surface-hover"
                >
                  <input
                    type="checkbox"
                    className="h-4 w-4 rounded border-border accent-primary"
                    checked={selected.has(name)}
                    onChange={(e) => toggle(name, e.target.checked)}
                  />
                  <span className="text-foreground">{r.name}</span>
                  {r.isStatic && <Badge variant="outline">Built-in</Badge>}
                </label>
              );
            })}
          </div>
        )}
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={onSave} isLoading={update.isPending} disabled={loading}>
            Save roles
          </Button>
        </div>
      </div>
    </Modal>
  );
}
