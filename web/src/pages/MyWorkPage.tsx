/**
 * Developer "My Work" view (Priority 12, view #2). My tasks across all my
 * projects, grouped by project then status. The list is server-scoped to the
 * caller: the backend filters by membership/assignment, so AssigneeId is only a
 * convenience filter, never the security boundary. Every item shows its
 * two-sided state (Developed / Verified) so nothing reads as done until QA.
 */
import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  ClipboardList,
  Gauge,
  ListChecks,
  ShieldCheck,
} from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import {
  Badge,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  EmptyState,
  Spinner,
} from '@/components/ui';
import { useAuth } from '@/features/auth';
import {
  DevVerifiedChips,
  isDeveloped,
  isOpen,
  isVerified,
  useDeliveryProjects,
  useMyWorkItems,
  type DeliveryWorkItemDto,
} from '@/features/delivery';
import {
  workItemPriorityLabel,
  workItemStatusLabel,
  workItemTypeLabel,
} from '@/features/engagement/types';

const STATUS_ORDER = [0, 1, 2, 3, 4, 5, 6, 7, 8];

export function MyWorkPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const itemsQuery = useMyWorkItems(user?.id);
  const projectsQuery = useDeliveryProjects();

  const projectName = useMemo(() => {
    const map = new Map<string, string>();
    for (const p of projectsQuery.data ?? []) {
      map.set(p.id, `${p.key ? `${p.key} · ` : ''}${p.title ?? 'Untitled project'}`);
    }
    return map;
  }, [projectsQuery.data]);

  const items = itemsQuery.data ?? [];

  const stats = useMemo(() => {
    const open = items.filter(isOpen);
    return {
      total: items.length,
      open: open.length,
      developed: items.filter(isDeveloped).length,
      verified: items.filter(isVerified).length,
    };
  }, [items]);

  // Group by project → status.
  const grouped = useMemo(() => {
    const byProject = new Map<string, DeliveryWorkItemDto[]>();
    for (const it of items) {
      const bucket = byProject.get(it.projectId) ?? [];
      bucket.push(it);
      byProject.set(it.projectId, bucket);
    }
    return [...byProject.entries()]
      .map(([projectId, projectItems]) => ({
        projectId,
        name: projectName.get(projectId) ?? 'Other project',
        items: projectItems,
        openCount: projectItems.filter(isOpen).length,
        statuses: STATUS_ORDER.map((status) => ({
          status,
          items: projectItems
            .filter((i) => i.status === status)
            .sort((a, b) => (a.dueDate ?? '9999').localeCompare(b.dueDate ?? '9999')),
        })).filter((s) => s.items.length > 0),
      }))
      .sort((a, b) => b.openCount - a.openCount);
  }, [items, projectName]);

  return (
    <div>
      <PageHeader
        title="My work"
        description="Everything assigned to you across your projects, grouped by project and status."
      />

      {itemsQuery.isLoading ? (
        <CenterSpinner />
      ) : itemsQuery.isError ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
            <p className="text-sm text-danger">Could not load your work items.</p>
            <button
              onClick={() => itemsQuery.refetch()}
              className="text-sm font-medium text-primary hover:underline"
            >
              Retry
            </button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
            <Kpi icon={ClipboardList} tone="primary" label="Assigned" value={String(stats.total)} hint={`${stats.open} still open`} />
            <Kpi icon={ListChecks} tone="warning" label="Open" value={String(stats.open)} hint="Not yet done" />
            <Kpi icon={Gauge} tone="primary" label="Developed" value={String(stats.developed)} hint="Marked dev-complete" />
            <Kpi icon={ShieldCheck} tone="success" label="Verified" value={String(stats.verified)} hint="QA-verified" />
          </div>

          {grouped.length === 0 ? (
            <Card>
              <CardContent className="p-0">
                <EmptyState
                  icon={CheckCircle2}
                  title="Nothing assigned to you"
                  description="Work assigned to you across your projects will show up here."
                  className="border-0"
                />
              </CardContent>
            </Card>
          ) : (
            grouped.map((group) => (
              <Card key={group.projectId}>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle>{group.name}</CardTitle>
                  <Badge variant="primary">{group.openCount} open</Badge>
                </CardHeader>
                <CardContent className="space-y-5">
                  {group.statuses.map((col) => (
                    <div key={col.status}>
                      <div className="mb-2 flex items-center gap-2">
                        <h4 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                          {workItemStatusLabel(col.status)}
                        </h4>
                        <span className="text-xs text-muted-foreground">
                          {col.items.length}
                        </span>
                      </div>
                      <div className="space-y-2">
                        {col.items.map((item) => (
                          <button
                            key={item.id}
                            onClick={() => navigate(`/work-items?workItemId=${item.id}`)}
                            className="flex w-full items-center justify-between gap-3 rounded-lg border border-border p-3 text-left transition-colors hover:bg-surface-hover"
                          >
                            <div className="min-w-0">
                              <p className="truncate text-sm font-medium text-foreground">
                                {item.title || 'Untitled item'}
                              </p>
                              <p className="mt-0.5 text-xs text-muted-foreground">
                                {workItemTypeLabel(item.type)} ·{' '}
                                {workItemPriorityLabel(item.priority)}
                                {item.dueDate
                                  ? ` · due ${item.dueDate.slice(0, 10)}`
                                  : ''}
                              </p>
                            </div>
                            <DevVerifiedChips
                              developed={isDeveloped(item)}
                              verified={isVerified(item)}
                            />
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            ))
          )}
        </div>
      )}
    </div>
  );
}

const toneClasses: Record<string, string> = {
  primary: 'bg-primary/10 text-primary',
  success: 'bg-success/10 text-success',
  warning: 'bg-warning/10 text-warning',
  danger: 'bg-danger/10 text-danger',
};

function Kpi({
  icon: Icon,
  tone,
  label,
  value,
  hint,
}: {
  icon: typeof ListChecks;
  tone: keyof typeof toneClasses;
  label: string;
  value: string;
  hint: string;
}) {
  return (
    <Card>
      <CardContent className="p-5">
        <div
          className={`flex h-10 w-10 items-center justify-center rounded-lg ${toneClasses[tone]}`}
        >
          <Icon className="h-5 w-5" />
        </div>
        <p className="mt-4 text-2xl font-semibold text-foreground">{value}</p>
        <p className="mt-1 text-sm font-medium text-foreground">{label}</p>
        <p className="text-xs text-muted-foreground">{hint}</p>
      </CardContent>
    </Card>
  );
}

function CenterSpinner() {
  return (
    <div className="flex items-center justify-center py-16 text-muted-foreground">
      <Spinner className="h-6 w-6" />
    </div>
  );
}
