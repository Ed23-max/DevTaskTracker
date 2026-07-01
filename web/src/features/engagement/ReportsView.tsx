import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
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
  Download,
  ListChecks,
  ShieldAlert,
  X,
} from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Dropdown,
  DropdownItem,
  EmptyState,
  Spinner,
} from '@/components/ui';
import { useApi } from '@/lib/useApi';
import { useAuth } from '@/features/auth';
import { UserPicker, toastInfo } from '@/features/common';
import { SavedFilterBar } from '@/features/savedfilters';
import { useMemberLookup } from './useMemberLookup';
import {
  WORK_ITEM_PRIORITY_LABELS,
  WORK_ITEM_STATUS_LABELS,
  workItemPriorityLabel,
  workItemStatusLabel,
  type BlockedItemsDto,
  type OverdueItemDto,
  type ProjectProgressDto,
  type StatusBreakdownDto,
  type WorkloadDto,
} from './types';

const STATUS_COLORS = [
  '#94a3b8', // Assigned
  '#64748b', // Pending
  '#6366f1', // In Development
  '#f59e0b', // Ready for Testing
  '#a855f7', // In QA
  '#0ea5e9', // QA Certified
  '#8b5cf6', // PO Review
  '#14b8a6', // Ready for Production
  '#22c55e', // Done
];

function colorForStatus(status: number): string {
  return STATUS_COLORS[status] ?? '#94a3b8';
}

interface ReportFilters {
  from: string;
  to: string;
  status: number | '';
  priority: number | '';
  assigneeId: string | null;
}

const EMPTY_FILTERS: ReportFilters = {
  from: '',
  to: '',
  status: '',
  priority: '',
  assigneeId: null,
};

const REPORTS_ENTITY_TYPE = 'Reports';

function toCsv(headers: string[], rows: (string | number)[][]): string {
  const escape = (v: string | number) => {
    const s = String(v ?? '');
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return [headers, ...rows].map((r) => r.map(escape).join(',')).join('\r\n');
}

function downloadCsv(filename: string, content: string): void {
  const blob = new Blob(['﻿' + content], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function ReportsView({ projectId }: { projectId: string }) {
  const api = useApi();
  const navigate = useNavigate();
  const { hasPermission } = useAuth();
  const { nameFor } = useMemberLookup();
  const canExport = hasPermission('DevTracker.Engagement.Reports.Export');

  const [filters, setFilters] = useState<ReportFilters>(EMPTY_FILTERS);
  const hasActiveFilters =
    filters.from !== '' ||
    filters.to !== '' ||
    filters.status !== '' ||
    filters.priority !== '' ||
    filters.assigneeId != null;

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
        .filter((item) =>
          filters.assigneeId ? item.assigneeId === filters.assigneeId : true,
        )
        .map((item) => ({
          name: item.assigneeId ? nameFor(item.assigneeId) : 'Unassigned',
          open: item.openCount,
          points: item.openStoryPoints,
        }))
        .sort((a, b) => b.open - a.open),
    [workload.data, nameFor, filters.assigneeId],
  );

  const allOverdue = overdue.data ?? [];

  const overdueItems = useMemo(() => {
    const fromTs = filters.from ? new Date(filters.from).getTime() : null;
    const toTs = filters.to ? new Date(filters.to).getTime() + 86_400_000 : null;
    return allOverdue.filter((item) => {
      if (filters.status !== '' && item.status !== filters.status) return false;
      if (filters.priority !== '' && item.priority !== filters.priority) return false;
      if (filters.assigneeId && item.assigneeId !== filters.assigneeId) return false;
      const due = item.dueDate ? new Date(item.dueDate).getTime() : NaN;
      if (fromTs != null && !(due >= fromTs)) return false;
      if (toTs != null && !(due < toTs)) return false;
      return true;
    });
  }, [allOverdue, filters]);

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

  const exportOverdue = () => {
    const rows = overdueItems.map((i) => [
      i.assigneeId ? nameFor(i.assigneeId) : 'Unassigned',
      workItemStatusLabel(i.status),
      workItemPriorityLabel(i.priority),
      formatDate(i.dueDate),
      i.daysOverdue,
    ]);
    if (rows.length === 0) {
      toastInfo('Nothing to export', 'No overdue items match the current filters.');
      return;
    }
    downloadCsv(
      `overdue-${projectId}-${format(new Date(), 'yyyyMMdd')}.csv`,
      toCsv(['Assignee', 'Status', 'Priority', 'Due date', 'Days late'], rows),
    );
  };

  const exportWorkload = () => {
    const rows = workloadData.map((w) => [w.name, w.open, w.points]);
    if (rows.length === 0) {
      toastInfo('Nothing to export', 'No workload data for the current filters.');
      return;
    }
    downloadCsv(
      `workload-${projectId}-${format(new Date(), 'yyyyMMdd')}.csv`,
      toCsv(['Assignee', 'Open items', 'Story points'], rows),
    );
  };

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

  return (
    <div className="space-y-6">
      {/* Filter + saved-view toolbar */}
      <Card>
        <CardContent className="flex flex-col gap-3 p-4 lg:flex-row lg:flex-wrap lg:items-end">
          <FilterField label="From">
            <input
              type="date"
              value={filters.from}
              max={filters.to || undefined}
              onChange={(e) => setFilters((f) => ({ ...f, from: e.target.value }))}
              className={inputClass}
            />
          </FilterField>
          <FilterField label="To">
            <input
              type="date"
              value={filters.to}
              min={filters.from || undefined}
              onChange={(e) => setFilters((f) => ({ ...f, to: e.target.value }))}
              className={inputClass}
            />
          </FilterField>
          <FilterField label="Status">
            <select
              value={filters.status}
              onChange={(e) =>
                setFilters((f) => ({
                  ...f,
                  status: e.target.value === '' ? '' : Number(e.target.value),
                }))
              }
              className={inputClass}
            >
              <option value="">All</option>
              {Object.entries(WORK_ITEM_STATUS_LABELS).map(([v, label]) => (
                <option key={v} value={v}>
                  {label}
                </option>
              ))}
            </select>
          </FilterField>
          <FilterField label="Priority">
            <select
              value={filters.priority}
              onChange={(e) =>
                setFilters((f) => ({
                  ...f,
                  priority: e.target.value === '' ? '' : Number(e.target.value),
                }))
              }
              className={inputClass}
            >
              <option value="">All</option>
              {Object.entries(WORK_ITEM_PRIORITY_LABELS).map(([v, label]) => (
                <option key={v} value={v}>
                  {label}
                </option>
              ))}
            </select>
          </FilterField>
          <FilterField label="Assignee" className="min-w-[12rem]">
            <UserPicker
              value={filters.assigneeId}
              onChange={(id) => setFilters((f) => ({ ...f, assigneeId: id }))}
              placeholder="Anyone"
            />
          </FilterField>

          <div className="flex flex-1 flex-wrap items-center justify-end gap-2">
            {hasActiveFilters && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setFilters(EMPTY_FILTERS)}
              >
                <X className="h-4 w-4" /> Clear
              </Button>
            )}
            <SavedFilterBar
              entityType={REPORTS_ENTITY_TYPE}
              current={filters}
              onApply={(saved) => setFilters({ ...EMPTY_FILTERS, ...saved })}
            />
            {canExport && (
              <Dropdown
                align="end"
                trigger={({ toggle }) => (
                  <Button variant="outline" size="sm" onClick={toggle}>
                    <Download className="h-4 w-4" /> Export
                  </Button>
                )}
              >
                {({ close }) => (
                  <>
                    <DropdownItem
                      onClick={() => {
                        close();
                        exportOverdue();
                      }}
                    >
                      Overdue items (CSV)
                    </DropdownItem>
                    <DropdownItem
                      onClick={() => {
                        close();
                        exportWorkload();
                      }}
                    >
                      Workload (CSV)
                    </DropdownItem>
                  </>
                )}
              </Dropdown>
            )}
          </div>
        </CardContent>
      </Card>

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
          value={String(allOverdue.length)}
          hint="Past due date"
        />
        <Kpi
          icon={ShieldAlert}
          tone="danger"
          label="Blocked"
          value={String(blocked.data?.blockedCount ?? 0)}
          hint="Blocked by another item"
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
            {overdueItems.length}
            {hasActiveFilters ? ` of ${allOverdue.length}` : ''} overdue
          </Badge>
        </CardHeader>
        <CardContent>
          {overdueItems.length === 0 ? (
            <EmptyState
              icon={AlertOctagon}
              title={hasActiveFilters ? 'No matches' : 'Nothing overdue'}
              description={
                hasActiveFilters
                  ? 'No overdue items match the current filters.'
                  : 'Every item with a due date is on track. Nice work.'
              }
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
                  {overdueItems.map((item) => {
                    const openItem = () =>
                      navigate(`/work-items?workItemId=${item.workItemId}`);
                    return (
                    <tr
                      key={item.workItemId}
                      onClick={openItem}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          openItem();
                        }
                      }}
                      role="link"
                      tabIndex={0}
                      aria-label="Open work item"
                      className="cursor-pointer border-b border-border/60 transition-colors last:border-0 hover:bg-surface-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary/50"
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
                    );
                  })}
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

const inputClass =
  'h-9 w-full rounded-md border border-border bg-input px-2.5 text-sm text-foreground shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:border-primary';

const tooltipStyle = {
  background: 'rgb(var(--color-surface))',
  border: '1px solid rgb(var(--color-border))',
  borderRadius: 8,
  color: 'rgb(var(--color-foreground))',
  fontSize: 12,
};

function FilterField({
  label,
  className,
  children,
}: {
  label: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={className}>
      <label className="mb-1 block text-xs font-medium text-muted-foreground">
        {label}
      </label>
      {children}
    </div>
  );
}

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
