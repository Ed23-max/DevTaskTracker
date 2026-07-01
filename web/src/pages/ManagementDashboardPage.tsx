/**
 * Management dashboard (Priority 12, view #1). A multi-project roll-up across
 * every project the user can see — not a single-project selector. Each project
 * shows its two-sided completion (% Developed vs. % Verified & Validated, never
 * merged), an explicit schedule-variance number (on-track / behind by X days),
 * remaining work, and exactly where it is slipping.
 */
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
    Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  FolderKanban,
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
import {
  ScheduleVarianceBadge,
  TwoSidedProgress,
  aggregateRollups,
  useDeliveryProjects,
  useProjectRollups,
  type ProjectRollup,
} from '@/features/delivery';
import { useMemberLookup } from '@/features/engagement/useMemberLookup';
import { workItemStatusLabel } from '@/features/engagement/types';

const axisColor = 'rgb(var(--color-muted-foreground))';
const tooltipStyle = {
  background: 'rgb(var(--color-surface))',
  border: '1px solid rgb(var(--color-border))',
  borderRadius: 8,
  color: 'rgb(var(--color-foreground))',
  fontSize: 12,
};

function fmtHours(minutes: number): string {
  if (minutes <= 0) return '0h';
  const h = Math.round(minutes / 60);
  return `${h}h`;
}

export function ManagementDashboardPage() {
  const projectsQuery = useDeliveryProjects();
  const projects = projectsQuery.data;
  const { rollups, isLoading, isError, refetch } = useProjectRollups(projects);

  const portfolio = useMemo(() => aggregateRollups(rollups), [rollups]);

  const chartData = useMemo(
    () =>
      rollups.map((r) => ({
        name: r.project.key || r.project.title || 'Project',
        developed: Math.round(r.percentDeveloped),
        verified: Math.round(r.percentVerified),
      })),
    [rollups],
  );

  const loading = projectsQuery.isLoading || (projects && projects.length > 0 && isLoading);

  return (
    <div>
      <PageHeader
        title="Management dashboard"
        description="Portfolio delivery at a glance — developed vs. verified, on-track vs. behind, across every project you oversee."
      />

      {projectsQuery.isLoading ? (
        <CenterSpinner />
      ) : !projects || projects.length === 0 ? (
        <Card>
          <CardContent className="p-0">
            <EmptyState
              icon={FolderKanban}
              title="No projects to roll up"
              description="Once you have visibility of a project, its delivery metrics appear here."
              className="border-0"
            />
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {/* Portfolio KPIs */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Kpi
              icon={FolderKanban}
              tone="primary"
              label="Projects"
              value={String(portfolio.projectCount)}
              hint={`${portfolio.totalCount} work items`}
            />
            <Kpi
              icon={Gauge}
              tone="primary"
              label="% Developed"
              value={`${Math.round(portfolio.percentDeveloped)}%`}
              hint={`${portfolio.developedCount} of ${portfolio.totalCount} built`}
            />
            <Kpi
              icon={ShieldCheck}
              tone="success"
              label="% Verified & Validated"
              value={`${Math.round(portfolio.percentVerified)}%`}
              hint={`${portfolio.verifiedCount} of ${portfolio.totalCount} QA-verified`}
            />
            <Kpi
              icon={AlertTriangle}
              tone={portfolio.behindCount > 0 ? 'danger' : 'success'}
              label="Behind schedule"
              value={String(portfolio.behindCount)}
              hint={`${portfolio.onTrackCount} on track · ${portfolio.remainingCount} items remaining`}
            />
          </div>

          {isError && (
            <Card>
              <CardContent className="flex items-center justify-between py-4">
                <p className="text-sm text-warning">
                  Some project metrics could not be loaded and may be incomplete.
                </p>
                <button
                  onClick={refetch}
                  className="text-sm font-medium text-primary hover:underline"
                >
                  Retry
                </button>
              </CardContent>
            </Card>
          )}

          {/* Developed vs Verified per project — two distinct bars, never merged */}
          <Card>
            <CardHeader>
              <CardTitle>Developed vs. Verified &amp; Validated by project</CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <CenterSpinner />
              ) : (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart
                    data={chartData}
                    margin={{ top: 8, right: 8, bottom: 8, left: -16 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="rgb(var(--color-border))" />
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
                      domain={[0, 100]}
                      tickFormatter={(v) => `${v}%`}
                      tick={{ fontSize: 11, fill: axisColor }}
                      stroke={axisColor}
                    />
                    <Tooltip
                      contentStyle={tooltipStyle}
                      cursor={{ opacity: 0.1 }}
                      formatter={(v) => `${v as number}%`}
                    />
                    <Legend wrapperStyle={{ fontSize: 12 }} />
                    <Bar
                      dataKey="developed"
                      name="Developed"
                      fill="#0ea5e9"
                      radius={[4, 4, 0, 0]}
                    />
                    <Bar
                      dataKey="verified"
                      name="Verified & Validated"
                      fill="#22c55e"
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>

          {/* Per-project roll-up cards */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {rollups.map((r) => (
              <ProjectRollupCard key={r.project.id} rollup={r} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function ProjectRollupCard({ rollup }: { rollup: ProjectRollup }) {
  const { nameFor } = useMemberLookup();
  const [open, setOpen] = useState(false);
  const r = rollup;

  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between gap-3">
        <div className="min-w-0">
          <CardTitle className="truncate">
            <Link
              to={`/projects/${r.project.id}`}
              className="hover:text-primary hover:underline"
            >
              {r.project.key ? `${r.project.key} · ` : ''}
              {r.project.title ?? 'Untitled project'}
            </Link>
          </CardTitle>
          <p className="mt-1 text-xs text-muted-foreground">
            {r.totalCount} items · {r.remainingCount} remaining ·{' '}
            {fmtHours(r.remainingMinutes)} est. left
          </p>
        </div>
        <ScheduleVarianceBadge variance={r.variance} />
      </CardHeader>
      <CardContent className="space-y-4">
        <TwoSidedProgress
          percentDeveloped={r.percentDeveloped}
          percentVerified={r.percentVerified}
          developedCount={r.developedCount}
          verifiedCount={r.verifiedCount}
          totalCount={r.totalCount}
        />

        {!r.serverProvidedSplit && r.totalCount > 0 && (
          <p className="text-[11px] text-muted-foreground">
            Developed/verified split derived client-side from work-item state.
          </p>
        )}

        {r.slipping.length > 0 ? (
          <div className="rounded-lg border border-danger/30 bg-danger/5 p-3">
            <button
              onClick={() => setOpen((o) => !o)}
              className="flex w-full items-center justify-between text-left"
            >
              <span className="inline-flex items-center gap-1.5 text-sm font-medium text-danger">
                <AlertTriangle className="h-4 w-4" />
                Slipping here — {r.slipping.length} overdue item
                {r.slipping.length === 1 ? '' : 's'}
              </span>
              {open ? (
                <ChevronDown className="h-4 w-4 text-danger" />
              ) : (
                <ChevronRight className="h-4 w-4 text-danger" />
              )}
            </button>
            {open && (
              <ul className="mt-2 space-y-1.5">
                {r.slipping.slice(0, 8).map((item) => {
                  const daysLate = item.dueDate
                    ? Math.ceil(
                        (Date.now() - new Date(item.dueDate).getTime()) / 86_400_000,
                      )
                    : 0;
                  return (
                    <li
                      key={item.id}
                      className="flex items-center justify-between gap-2 text-xs"
                    >
                      <Link
                        to={`/work-items?workItemId=${item.id}`}
                        className="min-w-0 flex-1 truncate text-foreground hover:text-primary hover:underline"
                      >
                        {item.title || 'Untitled item'}
                        <span className="ml-1 text-muted-foreground">
                          · {workItemStatusLabel(item.status)} ·{' '}
                          {item.assigneeId ? nameFor(item.assigneeId) : 'Unassigned'}
                        </span>
                      </Link>
                      <Badge variant="danger">{daysLate}d late</Badge>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        ) : (
          <p className="inline-flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="h-3.5 w-3.5" /> No overdue work — on plan.
          </p>
        )}
      </CardContent>
    </Card>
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
