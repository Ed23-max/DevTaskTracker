import { useEffect, useMemo, useState } from 'react';
import { Search, ShieldCheck, UserCog } from 'lucide-react';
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
import { extractApiError } from '@/features/settings/controls';
import {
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

  useEffect(() => {
    const t = window.setTimeout(() => setDebounced(search), 300);
    return () => window.clearTimeout(t);
  }, [search]);

  const users = useUsers(debounced);
  const items = users.data?.items ?? [];

  return (
    <div className="space-y-4">
      <div className="max-w-sm">
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          leftIcon={<Search className="h-4 w-4" />}
          placeholder="Search users…"
        />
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
                return (
                  <div key={u.id} className="flex items-center gap-3 px-4 py-3">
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
                    {canManage && (
                      <Button size="sm" variant="outline" onClick={() => setEditing(u)}>
                        <ShieldCheck className="h-4 w-4" /> Roles
                      </Button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {editing && <UserRolesModal user={editing} onClose={() => setEditing(null)} />}
    </div>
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
