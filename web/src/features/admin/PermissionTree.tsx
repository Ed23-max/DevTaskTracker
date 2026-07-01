import { useEffect, useMemo, useState } from 'react';
import { Save } from 'lucide-react';
import { Button, Spinner } from '@/components/ui';
import { toastError, toastSuccess } from '@/features/common';
import { cn } from '@/lib/utils';
import { extractApiError } from '@/features/settings/controls';
import { useRolePermissions, useUpdateRolePermissions } from './hooks';
import type { PermissionGrantInfoDto } from './types';

/** Is this permission granted by a provider other than the role we're editing? */
function isInherited(p: PermissionGrantInfoDto): boolean {
  return (p.grantedProviders ?? []).some((gp) => gp.providerName && gp.providerName !== 'R');
}

/**
 * Grouped permission tree with checkboxes for a single role, backed by
 * /permission-management/permissions?providerName=R&providerKey={roleName}.
 * Parent/child relationships cascade; inherited grants are shown read-only.
 */
export function PermissionTree({
  roleName,
  canEdit,
}: {
  roleName: string;
  canEdit: boolean;
}) {
  const query = useRolePermissions(roleName);
  const update = useUpdateRolePermissions(roleName);
  const [granted, setGranted] = useState<Set<string>>(new Set());
  const [initial, setInitial] = useState<Set<string>>(new Set());

  const allPerms = useMemo<PermissionGrantInfoDto[]>(
    () => (query.data?.groups ?? []).flatMap((g) => g.permissions ?? []),
    [query.data],
  );

  // children lookup by parentName
  const childrenOf = useMemo(() => {
    const map = new Map<string, PermissionGrantInfoDto[]>();
    for (const p of allPerms) {
      if (p.parentName) {
        const arr = map.get(p.parentName) ?? [];
        arr.push(p);
        map.set(p.parentName, arr);
      }
    }
    return map;
  }, [allPerms]);

  const byName = useMemo(() => {
    const m = new Map<string, PermissionGrantInfoDto>();
    for (const p of allPerms) m.set(p.name, p);
    return m;
  }, [allPerms]);

  useEffect(() => {
    const init = new Set(allPerms.filter((p) => p.isGranted).map((p) => p.name));
    setGranted(new Set(init));
    setInitial(init);
  }, [allPerms]);

  function collectDescendants(name: string, acc: Set<string>) {
    for (const child of childrenOf.get(name) ?? []) {
      if (!acc.has(child.name)) {
        acc.add(child.name);
        collectDescendants(child.name, acc);
      }
    }
  }

  function toggle(perm: PermissionGrantInfoDto, next: boolean) {
    setGranted((prev) => {
      const set = new Set(prev);
      const affected = new Set<string>([perm.name]);
      collectDescendants(perm.name, affected);
      for (const n of affected) {
        if (next) set.add(n);
        else set.delete(n);
      }
      // Granting a child implies granting its ancestors.
      if (next) {
        let cursor = perm.parentName;
        while (cursor) {
          set.add(cursor);
          cursor = byName.get(cursor)?.parentName ?? null;
        }
      }
      return set;
    });
  }

  const dirty = useMemo(() => {
    if (granted.size !== initial.size) return true;
    for (const n of granted) if (!initial.has(n)) return true;
    return false;
  }, [granted, initial]);

  function onSave() {
    update.mutate(
      { permissions: allPerms.map((p) => ({ name: p.name, isGranted: granted.has(p.name) })) },
      {
        onSuccess: () => toastSuccess('Permissions updated', roleName),
        onError: (error) => toastError('Could not save permissions', extractApiError(error)),
      },
    );
  }

  if (query.isLoading) {
    return (
      <div className="flex justify-center py-16">
        <Spinner className="h-6 w-6 text-primary" />
      </div>
    );
  }
  if (query.isError) {
    return (
      <p className="py-10 text-center text-sm text-muted-foreground">
        {extractApiError(query.error, 'Could not load permissions.')}
      </p>
    );
  }

  const groups = query.data?.groups ?? [];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {granted.size} of {allPerms.length} permissions granted
        </p>
        {canEdit && (
          <Button size="sm" onClick={onSave} isLoading={update.isPending} disabled={!dirty}>
            <Save className="h-4 w-4" /> Save
          </Button>
        )}
      </div>

      <div className="max-h-[60vh] space-y-4 overflow-y-auto pr-1 scrollbar-thin">
        {groups.map((group) => {
          const perms = group.permissions ?? [];
          if (perms.length === 0) return null;
          return (
            <div key={group.name} className="rounded-lg border border-border">
              <div className="border-b border-border bg-muted/40 px-4 py-2">
                <h4 className="text-sm font-semibold text-foreground">
                  {group.displayName || group.name}
                </h4>
              </div>
              <div className="divide-y divide-border">
                {perms.map((p) => {
                  const inherited = isInherited(p);
                  const checked = granted.has(p.name) || inherited;
                  const depth = p.parentName ? 1 : 0;
                  return (
                    <label
                      key={p.name}
                      className={cn(
                        'flex cursor-pointer items-center gap-2.5 px-4 py-2 text-sm transition-colors hover:bg-surface-hover',
                        (!canEdit || inherited) && 'cursor-not-allowed opacity-90',
                      )}
                      style={{ paddingLeft: `${16 + depth * 20}px` }}
                    >
                      <input
                        type="checkbox"
                        className="h-4 w-4 shrink-0 rounded border-border accent-primary"
                        checked={checked}
                        disabled={!canEdit || inherited}
                        onChange={(e) => toggle(p, e.target.checked)}
                      />
                      <span className="text-foreground">{p.displayName || p.name}</span>
                      {inherited && (
                        <span className="text-xs text-muted-foreground">(inherited)</span>
                      )}
                    </label>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
