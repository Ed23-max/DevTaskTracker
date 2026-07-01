import { useMemo, useState } from 'react';
import { ShieldAlert } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, CardContent, EmptyState } from '@/components/ui';
import { useAuth } from '@/features/auth/auth-context';
import { TabBar } from '@/features/settings';
import { AuditLogTab, RolesTab, UsersTab } from '@/features/admin';

export function AdminPage() {
  const { hasPermission } = useAuth();
  const canRoles = hasPermission('DevTracker.Access.ManageRoles');
  const canUsers = hasPermission('DevTracker.Access.ManageUsers');
  const canAudit = hasPermission('DevTracker.Access.ViewAuditLog');

  const tabs = useMemo(() => {
    const t: { key: string; label: string }[] = [];
    if (canRoles) t.push({ key: 'roles', label: 'Roles' });
    if (canAudit) t.push({ key: 'audit', label: 'Audit Log' });
    if (canUsers) t.push({ key: 'users', label: 'Users' });
    return t;
  }, [canRoles, canAudit, canUsers]);

  const [tab, setTab] = useState<string>(tabs[0]?.key ?? 'roles');
  const active = tabs.some((t) => t.key === tab) ? tab : tabs[0]?.key;

  // Whole-page gate: requires role or user management access.
  if (!canRoles && !canUsers) {
    return (
      <div>
        <PageHeader title="Administration" />
        <Card>
          <CardContent className="p-0">
            <EmptyState
              icon={ShieldAlert}
              title="Access denied"
              description="You do not have permission to administer roles or users."
              className="border-0"
            />
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="Administration"
        description="Manage roles, permissions, users, and review the permission audit trail."
      />
      <TabBar tabs={tabs} active={active ?? ''} onChange={setTab} />

      {active === 'roles' && <RolesTab />}
      {active === 'audit' && <AuditLogTab />}
      {active === 'users' && <UsersTab />}
    </div>
  );
}
