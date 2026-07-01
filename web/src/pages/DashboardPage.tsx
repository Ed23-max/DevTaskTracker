import { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { format, formatDistanceToNow, parseISO } from 'date-fns';
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Clock,
  FolderKanban,
  ListChecks,
  ShieldAlert,
  Timer,
  TrendingUp,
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
import { useApi } from '@/lib/useApi';
import { useAuth } from '@/features/auth';
import { TwoSidedProgress, splitFromStatusCounts } from '@/features/delivery';
import { ProjectSelector } from '@/features/engagement/ProjectSelector';
import { useProjects, useSelectedProject } from '@/features/engagement/useProjects';
import { useMemberLookup } from '@/features/engagement/useMemberLookup';
import {
  sprintStatusLabel,
  workItemPriorityLabel,
  workItemStatusLabel,
  workItemTypeLabel,
  type ActivityLogDto,
  type PagedResult,
  type ProjectDashboardDto,
  type SprintSummaryDto,
  type WorkItemSummaryDto,
} from '@/features/engagement/types';

const OPEN_STATUSES = new Set([0, 1, 2, 3, 4, 5, 6, 7]); // everything before Done (8)

function timeAgo(value: string): string {
  try {
    return formatDistanceToNow(parseISO(value), { addSuffix: true });
  } catch {
    return '';
  }
}

/** Turn an activity action code ("DeveloperCompleted") into readable text. */
function humanizeAction(action: string | null | undefined): string {
  if (!action) return 'updated';
  return action.replace(/([a-z0-9])([A-Z])/g, '$1 $2').toLowerCase();
}

function shortDate(value: string): string {
  try {
    return format(parseISO(value), 'MMM d');
  } catch {
    return value;
  }
}

const toneClasses: Record<string, string> = {
  primary: 'bg-primary/10 text-primary',
  success: 'bg-success/10 text-success',
  warning: 'bg-warning/10 text-warning',
  danger: 'bg-danger/10 text-danger',
};

export function DashboardPage() {
  const { user } = useAuth();
  const displayName = (user?.name || user?.userName || '').split(' ')[0];

  const projectsQuery = useProjects();
  const { selectedId, select } = useSelectedProject(projectsQuery.data);
  const projects = projectsQuery.data ?? [];

  return (
    <div>
      <PageHeader
        title={displayName ? `Welcome back, ${displayName}` : 'Dashboard'}
        description="Your workspace at a glance — live metrics from across your projects."
        actions={
          projects.length > 0 && selectedId ? (
            <ProjectSelector
              projects={projects}
              value={selectedId}
              onChange={select}
            />
          ) : undefined
        }
      />

      {/* Personal widgets (not project-scoped) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <MyTasksCard userId={user?.id} />
        <RecentActivityCard className="lg:col-span-2" />
      </div>

      {/* Project-scoped widgets */}
      {projectsQuery.isLoading ? (
        <div className="mt-6 flex items-center justify-center py-16 text-muted-foreground">
          <Spinner className="h-6 w-6" />
        </div>
      ) : projects.length === 0 ? (
        <Card className="mt-6">
          <CardContent className="p-0">
            <EmptyState
              icon={FolderKanban}
              title="No projects yet"
              description="Create a project to start seeing delivery metrics here."
              className="border-0"
            />
          </CardContent>
        </Card>
      ) : (
        selectedId && <ProjectDashboard key={selectedId} projectId={selectedId} />
      )}
    </div>
  );
}

// --- My Tasks ---------------------------------------------------------------

function MyTasksCard({ userId }: { userId: string | undefined }) {
  const api = useApi();
  const navigate = useNavigate();

  const query = useQuery({
    queryKey: ['dashboard', 'my-tasks', userId],
    enabled: !!userId,
    queryFn: () =>
      api.get<PagedResult<WorkItemSummaryDto>>('/app/work-item', {
        params: {
          AssigneeId: userId,
          MaxResultCount: 50,
          Sorting: 'dueDate',
        },
      }),
  });

  const openItems = useMemo(
    () => (query.data?.items ?? []).filter((i) => OPEN_STATUSES.has(i.status)),
    [query.data],
  );
  const assignedCount = query.data?.totalCount ?? 0;

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>My tasks</CardTitle>
        <Badge variant="primary">{assignedCount} assigned</Badge>
      </CardHeader>
      <CardContent className="space-y-2">
        {!userId || query.isLoading ? (
          <Loading />
        ) : query.isError ? (
          <ErrorNote onRetry={() => query.refetch()} />
        ) : openItems.length === 0 ? (
          <EmptyState
            icon={CheckCircle2}
            title="You're all caught up"
            description="Open items assigned to you will show up here."
            className="border-0 bg-transparent py-8"
          />
        ) : (
          <>
            {openItems.slice(0, 6).map((item) => (
              <button
                key={item.id}
                onClick={() => navigate(`/work-items?highlight=${item.id}`)}
                className="flex w-full items-start justify-between gap-2 rounded-lg border border-border p-3 text-left transition-colors hover:bg-surface-hover"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-foreground">
                    {item.title || 'Untitled item'}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {workItemTypeLabel(item.type)} · {workItemStatusLabel(item.status)}
                  </p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1">
                  <Badge variant="outline">{workItemPriorityLabel(item.priority)}</Badge>
                  {item.dueDate && (
                    <span className="text-[11px] text-muted-foreground">
                      {shortDate(item.dueDate)}
                    </span>
                  )}
                </div>
              </button>
            ))}
            <button
              onClick={() => navigate('/work-items')}
              className="inline-flex items-center gap-1 pt-1 text-sm font-medium text-primary hover:underline"
            >
              View all <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </>
        )}
      </CardContent>
    </Card>
  );
}

// --- Recent activity --------------------------------------------------------

function RecentActivityCard({ className }: { className?: string }) {
  const api = useApi();
  const { nameFor } = useMemberLookup();

  const query = useQuery({
    queryKey: ['dashboard', 'activity'],
    queryFn: () =>
      api.get<PagedResult<ActivityLogDto>>('/app/activity-log', {
        params: { MaxResultCount: 10, Sorting: 'timestamp desc' },
      }),
  });

  const items = query.data?.items ?? [];

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>Recent activity</CardTitle>
      </CardHeader>
      <CardContent>
        {query.isLoading ? (
          <Loading />
        ) : query.isError ? (
          <ErrorNote onRetry={() => query.refetch()} />
        ) : items.length === 0 ? (
          <EmptyState
            icon={Clock}
            title="No activity yet"
            description="Task updates, comments, and sprint changes will appear here once your team gets moving."
            className="border-0 bg-transparent py-10"
          />
        ) : (
          <ul className="space-y-1">
            {items.map((a) => {
              const isWorkItem = a.entityType === 'WorkItem';
              const inner = (
                <>
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <Activity className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm text-foreground">
                      <span className="font-medium">{nameFor(a.userId)}</span>{' '}
                      {humanizeAction(a.action)}{' '}
                      <span className="text-muted-foreground">
                        {isWorkItem ? 'a work item' : a.entityType || 'an item'}
                      </span>
                    </p>
                    <p className="text-xs text-muted-foreground">{timeAgo(a.timestamp)}</p>
                  </div>
                </>
              );
              return isWorkItem ? (
                <li key={a.id}>
                  <Link
                    to={`/work-items?workItemId=${a.entityId}`}
                    className="-mx-2 flex items-start gap-3 rounded-md px-2 py-1.5 transition-colors hover:bg-muted"
                  >
                    {inner}
                  </Link>
                </li>
              ) : (
                <li key={a.id} className="flex items-start gap-3 px-2 py-1.5">
                  {inner}
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}

// --- Project-scoped dashboard ----------------------------------------------

function ProjectDashboard({ projectId }: { projectId: string }) {
  const api = useApi();
  const { nameFor } = useMemberLookup();

  const dashboard = useQuery({
    queryKey: ['dashboard', 'project', projectId],
    queryFn: () =>
      api.get<ProjectDashboardDto>(
        `/app/dashboard/project-dashboard/${projectId}`,
      ),
  });

  const sprint = useQuery({
    queryKey: ['dashboard', 'active-sprint', projectId],
    queryFn: () =>
      api.get<PagedResult<SprintSummaryDto>>('/app/sprint', {
        params: { ProjectId: projectId, Status: 1, MaxResultCount: 1 },
      }),
    select: (data) => data.items[0] ?? null,
  });

  const upcoming = useQuery({
    queryKey: ['dashboard', 'upcoming', projectId],
    queryFn: () =>
      api.get<PagedResult<WorkItemSummaryDto>>('/app/work-item', {
        params: { ProjectId: projectId, Sorting: 'dueDate', MaxResultCount: 50 },
      }),
  });

  const d = dashboard.data;

  const workloadData = useMemo(
    () =>
      (d?.workload ?? [])
        .map((w) => ({
          name: w.assigneeId ? nameFor(w.assigneeId) : 'Unassigned',
          open: w.openCount,
        }))
        .sort((a, b) => b.open - a.open)
        .slice(0, 8),
    [d?.workload, nameFor],
  );

  const upcomingItems = useMemo(() => {
    const now = Date.now();
    return (upcoming.data?.items ?? [])
      .filter(
        (i) =>
          i.dueDate != null &&
          OPEN_STATUSES.has(i.status) &&
          new Date(i.dueDate).getTime() >= now,
      )
      .slice(0, 6);
  }, [upcoming.data]);

  if (dashboard.isLoading) {
    return (
      <div className="mt-6 flex items-center justify-center py-16 text-muted-foreground">
        <Spinner className="h-6 w-6" />
      </div>
    );
  }

  if (dashboard.isError || !d) {
    return (
      <Card className="mt-6">
        <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
          <p className="text-sm text-danger">Could not load project metrics.</p>
          <button
            onClick={() => dashboard.refetch()}
            className="text-sm font-medium text-primary hover:underline"
          >
            Retry
          </button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="mt-6 space-y-6">
      {/* Project summary KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi
          icon={CheckCircle2}
          tone="success"
          label="Progress"
          value={`${Math.round(d.percentDone)}%`}
          hint={`${d.doneCount} of ${d.totalCount} done`}
        />
        <Kpi
          icon={ListChecks}
          tone="primary"
          label="Total items"
          value={String(d.totalCount)}
          hint="In this project"
        />
        <Kpi
          icon={CalendarClock}
          tone="warning"
          label="Overdue"
          value={String(d.overdueCount)}
          hint="Past due date"
        />
        <Kpi
          icon={ShieldAlert}
          tone="danger"
          label="Blocked"
          value={String(d.blockedCount)}
          hint="Blocked by another item"
        />
      </div>

      {/* Two-sided completion — Developed vs. Verified & Validated (never merged) */}
      <Card>
        <CardHeader>
          <CardTitle>Completion — Developed vs. Verified &amp; Validated</CardTitle>
        </CardHeader>
        <CardContent>
          {(() => {
            const split =
              d.percentDeveloped != null && d.percentVerified != null
                ? {
                    percentDeveloped: d.percentDeveloped,
                    percentVerified: d.percentVerified,
                    developedCount: d.developedCount ?? undefined,
                    verifiedCount: d.verifiedCount ?? undefined,
                  }
                : (() => {
                    const s = splitFromStatusCounts(d.statusCounts);
                    return {
                      percentDeveloped: s.percentDeveloped,
                      percentVerified: s.percentVerified,
                      developedCount: s.developedCount,
                      verifiedCount: s.verifiedCount,
                    };
                  })();
            return (
              <TwoSidedProgress
                percentDeveloped={split.percentDeveloped}
                percentVerified={split.percentVerified}
                developedCount={split.developedCount ?? undefined}
                verifiedCount={split.verifiedCount ?? undefined}
                totalCount={d.totalCount}
              />
            );
          })()}
          <p className="mt-3 text-xs text-muted-foreground">
            Nothing counts as delivered until QA has verified it. The two figures
            are tracked separately, never merged.
          </p>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Workload */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Workload by assignee</CardTitle>
          </CardHeader>
          <CardContent>
            {workloadData.length === 0 ? (
              <EmptyState
                icon={ListChecks}
                title="No open work"
                description="Assignee workload appears once open items exist."
                className="border-0 bg-transparent py-10"
              />
            ) : (
              <ResponsiveContainer width="100%" height={260}>
                <BarChart
                  data={workloadData}
                  margin={{ top: 8, right: 8, bottom: 8, left: -16 }}
                >
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 11, fill: axisColor }}
                    interval={0}
                    angle={-20}
                    textAnchor="end"
                    height={54}
                    stroke={axisColor}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 11, fill: axisColor }}
                    stroke={axisColor}
                  />
                  <Tooltip contentStyle={tooltipStyle} cursor={{ opacity: 0.1 }} />
                  <Bar
                    dataKey="open"
                    name="Open items"
                    fill="#6366f1"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* Active sprint */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Active sprint</CardTitle>
            <Link
              to="/sprints"
              className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
            >
              View all <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </CardHeader>
          <CardContent>
            {sprint.isLoading ? (
              <Loading />
            ) : sprint.isError ? (
              <ErrorNote onRetry={() => sprint.refetch()} />
            ) : !sprint.data ? (
              <EmptyState
                icon={Timer}
                title="No active sprint"
                description="Start a sprint to track it here."
                className="border-0 bg-transparent py-8"
              />
            ) : (
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <p className="min-w-0 flex-1 truncate text-sm font-semibold text-foreground">
                    {sprint.data.title || 'Sprint'}
                  </p>
                  <Badge variant="success">
                    {sprintStatusLabel(sprint.data.status)}
                  </Badge>
                </div>
                {sprint.data.goal && (
                  <p className="text-sm text-muted-foreground">{sprint.data.goal}</p>
                )}
                <div className="flex flex-wrap gap-x-6 gap-y-1 text-xs text-muted-foreground">
                  {sprint.data.startDate && (
                    <span className="inline-flex items-center gap-1">
                      <CalendarClock className="h-3.5 w-3.5" />
                      {shortDate(sprint.data.startDate)}
                      {sprint.data.endDate && ` – ${shortDate(sprint.data.endDate)}`}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1">
                    <TrendingUp className="h-3.5 w-3.5" />
                    {sprint.data.committedPoints} pts committed
                  </span>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Upcoming deadlines */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Upcoming deadlines</CardTitle>
          <Link
            to="/backlog"
            className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
          >
            View all <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </CardHeader>
        <CardContent>
          {upcoming.isLoading ? (
            <Loading />
          ) : upcoming.isError ? (
            <ErrorNote onRetry={() => upcoming.refetch()} />
          ) : upcomingItems.length === 0 ? (
            <EmptyState
              icon={ClipboardList}
              title="Nothing due soon"
              description="Open items with a future due date will appear here."
              className="border-0 bg-transparent py-10"
            />
          ) : (
            <div className="space-y-2">
              {upcomingItems.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 rounded-lg border border-border p-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">
                      {item.title || 'Untitled item'}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {workItemTypeLabel(item.type)} ·{' '}
                      {item.assigneeId ? nameFor(item.assigneeId) : 'Unassigned'}
                    </p>
                  </div>
                  <Badge variant="warning" className="gap-1">
                    <AlertTriangle className="h-3 w-3" />
                    {item.dueDate ? shortDate(item.dueDate) : ''}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

// --- Shared bits ------------------------------------------------------------

const axisColor = 'rgb(var(--color-muted-foreground))';

const tooltipStyle = {
  background: 'rgb(var(--color-surface))',
  border: '1px solid rgb(var(--color-border))',
  borderRadius: 8,
  color: 'rgb(var(--color-foreground))',
  fontSize: 12,
};

function Kpi({
  icon: Icon,
  tone,
  label,
  value,
  hint,
}: {
  icon: typeof CheckCircle2;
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

function Loading() {
  return (
    <div className="flex items-center justify-center py-8 text-muted-foreground">
      <Spinner className="h-5 w-5" />
    </div>
  );
}

function ErrorNote({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="flex flex-col items-center gap-3 py-8 text-center">
      <p className="text-sm text-danger">Something went wrong loading this widget.</p>
      <button onClick={onRetry} className="text-sm font-medium text-primary hover:underline">
        Retry
      </button>
    </div>
  );
}
