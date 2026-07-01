import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { format, parseISO } from 'date-fns';
import {
  Bar,
  BarChart,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertOctagon,
  CalendarClock,
  CheckCircle2,
  ListChecks,
  ShieldAlert,
} from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  EmptyState,
  Spinner,
} from '@/components/ui';
import { useApi } from '@/lib/useApi';
import { useMemberLookup } from './useMemberLookup';
import {
  workItemPriorityLabel,
  workItemStatusLabel,
  type BlockedItemsDto,
  type OverdueItemDto,
  type ProjectProgressDto,
  type StatusBreakdownDto,
  type WorkloadDto,
} from './types';

const STATUS_COLORS = [
  '#94a3b8', // Backlog
  '#60a5fa', // To Do
  '#6366f1', // In Progress
  '#a855f7', // In Review
  '#22c55e', // Done
  '#14b8a6', // Accepted
  '#0ea5e9', // Released
];

function colorForStatus(status: number): string {
  return STATUS_COLORS[status] ?? '#94a3b8';
}

export function ReportsView({ projectId }: { projectId: string }) {
  const api = useApi();
  const { nameFor } = useMemberLookup();

  const progress = useQuery({
    queryKey: ['report', 'progress', projectId],
    queryFn: () =>
      api.get<ProjectProgressDto>(`/app/report/project-progress/${projectId}`),
  });
  const workload = useQuery({
    queryKey: ['report', 'workload', projectId],
    queryFn: () => api.get<WorkloadDto>(`/app/report/workload/${projectId}`),
  });
  const overdue = useQuery({
    queryKey: ['report', 'overdue', projectId],
    queryFn: () => api.get<OverdueItemDto[]>(`/app/report/overdue/${projectId}`),
  });
  const blocked = useQuery({
    queryKey: ['report', 'blocked', projectId],
    queryFn: () => api.get<BlockedItemsDto>(`/app/report/blocked/${projectId}`),
  });
  const statusBreakdown = useQuery({
    queryKey: ['report', 'status-breakdown', projectId],
    queryFn: () =>
      api.get<StatusBreakdownDto>(`/app/report/status-breakdown/${projectId}`),
  });

  const donutData = useMemo(
    () =>
      (statusBreakdown.data?.statusCounts ?? [])
        .filter((s) => s.count > 0)
        .map((s) => ({
          name: workItemStatusLabel(s.status),
          value: s.count,
          status: s.status,
        })),
    [statusBreakdown.data],
  );

  const workloadData = useMemo(
    () =>
      (workload.data?.items ?? [])
        .map((item) => ({
          name: item.assigneeId ? nameFor(item.assigneeId) : 'Unassigned',
          open: item.openCount,
          points: item.openStoryPoints,
        }))
        .sort((a, b) => b.open - a.open),
    [workload.data, nameFor],
  );

  const isLoading =
    progress.isLoading ||
    workload.isLoading ||
    overdue.isLoading ||
    blocked.isLoading ||
    statusBreakdown.isLoading;

  const isError =
    progress.isError ||
    workload.isError ||
    overdue.isError ||
    blocked.isError ||
    statusBreakdown.isError;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16 text-muted-foreground">
        <Spinner className="h-6 w-6" />
      </div>
    );
  }

  if (isError) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
          <p className="text-sm text-danger">Could not load report data.</p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              progress.refetch();
              workload.refetch();
              overdue.refetch();
              blocked.refetch();
              statusBreakdown.refetch();
            }}
          >
            Retry
          </Button>
        </CardContent>
      </Card>
    );
  }

  const overdueItems = overdue.data ?? [];

  return (
    <div className="space-y-6">
      {/* KPI cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi
          icon={CheckCircle2}
          tone="success"
          label="Progress"
          value={`${Math.round(progress.data?.percentDone ?? 0)}%`}
          hint={`${progress.data?.doneCount ?? 0} of ${progress.data?.totalCount ?? 0} done`}
        />
        <Kpi
          icon={ListChecks}
          tone="primary"
          label="Total items"
          value={String(progress.data?.totalCount ?? 0)}
          hint="In this project"
        />
        <Kpi
          icon={CalendarClock}
          tone="warning"
          label="Overdue"
          value={String(overdueItems.length)}
          hint="Past due date"
        />
        <Kpi
          icon={ShieldAlert}
          tone="danger"
          label="Blocked"
          value={String(blocked.data?.blockedCount ?? 0)}
          hint="Flagged as blocked"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Status breakdown donut */}
        <Card>
          <CardHeader>
            <CardTitle>Status breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            {donutData.length === 0 ? (
              <EmptyState
                icon={ListChecks}
                title="No work items"
                description="Status distribution appears once items exist."
                className="border-0 bg-transparent py-10"
              />
            ) : (
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie
                    data={donutData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={2}
                  >
                    {donutData.map((entry) => (
                      <Cell
                        key={entry.status}
                        fill={colorForStatus(entry.status)}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={tooltipStyle}
                    itemStyle={{ color: 'inherit' }}
                  />
                  <Legend
                    verticalAlign="bottom"
                    height={36}
                    iconType="circle"
                    wrapperStyle={{ fontSize: 12 }}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* Workload bar chart */}
        <Card>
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
              <ResponsiveContainer width="100%" height={280}>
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
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Bar
                    dataKey="open"
                    name="Open items"
                    fill="#6366f1"
                    radius={[4, 4, 0, 0]}
                  />
                  <Bar
                    dataKey="points"
                    name="Story points"
                    fill="#22c55e"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Overdue table */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Overdue items</CardTitle>
          <Badge variant={overdueItems.length ? 'warning' : 'default'}>
            {overdueItems.length} overdue
          </Badge>
        </CardHeader>
        <CardContent>
          {overdueItems.length === 0 ? (
            <EmptyState
              icon={AlertOctagon}
              title="Nothing overdue"
              description="Every item with a due date is on track. Nice work."
              className="border-0 bg-transparent py-10"
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-border text-xs uppercase tracking-wide text-muted-foreground">
                    <th className="py-2 pr-4 font-medium">Assignee</th>
                    <th className="py-2 pr-4 font-medium">Status</th>
                    <th className="py-2 pr-4 font-medium">Priority</th>
                    <th className="py-2 pr-4 font-medium">Due</th>
                    <th className="py-2 font-medium">Days late</th>
                  </tr>
                </thead>
                <tbody>
                  {overdueItems.map((item) => (
                    <tr
                      key={item.workItemId}
                      className="border-b border-border/60 last:border-0"
                    >
                      <td className="py-2.5 pr-4 text-foreground">
                        {item.assigneeId ? nameFor(item.assigneeId) : 'Unassigned'}
                      </td>
                      <td className="py-2.5 pr-4 text-muted-foreground">
                        {workItemStatusLabel(item.status)}
                      </td>
                      <td className="py-2.5 pr-4 text-muted-foreground">
                        {workItemPriorityLabel(item.priority)}
                      </td>
                      <td className="py-2.5 pr-4 text-muted-foreground">
                        {formatDate(item.dueDate)}
                      </td>
                      <td className="py-2.5">
                        <Badge variant="danger">{item.daysOverdue}d</Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

const axisColor = 'rgb(var(--color-muted-foreground))';

const tooltipStyle = {
  background: 'rgb(var(--color-surface))',
  border: '1px solid rgb(var(--color-border))',
  borderRadius: 8,
  color: 'rgb(var(--color-foreground))',
  fontSize: 12,
};

function formatDate(value: string): string {
  try {
    return format(parseISO(value), 'MMM d, yyyy');
  } catch {
    return value;
  }
}

const kpiTone: Record<string, string> = {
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
  icon: typeof CheckCircle2;
  tone: keyof typeof kpiTone;
  label: string;
  value: string;
  hint: string;
}) {
  return (
    <Card>
      <CardContent className="p-5">
        <div
          className={`flex h-10 w-10 items-center justify-center rounded-lg ${kpiTone[tone]}`}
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
