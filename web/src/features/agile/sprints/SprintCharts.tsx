import { format, parseISO } from 'date-fns';
import { Activity, BarChart3, TrendingDown } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  EmptyState,
  Spinner,
} from '@/components/ui';
import { useBurndown, useVelocity } from '../api';
import { ErrorPanel } from '../shared';

const axisStyle = { fontSize: 12, fill: 'rgb(var(--color-muted-foreground))' };
const gridColor = 'rgb(var(--color-border))';

const tooltipStyle = {
  backgroundColor: 'rgb(var(--color-surface))',
  border: '1px solid rgb(var(--color-border))',
  borderRadius: '0.5rem',
  fontSize: '0.75rem',
  color: 'rgb(var(--color-foreground))',
};

function ChartFrame({
  title,
  icon: Icon,
  children,
}: {
  title: string;
  icon: typeof Activity;
  children: React.ReactNode;
}) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center gap-2">
        <Icon className="h-4 w-4 text-primary" />
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent className="h-72">{children}</CardContent>
    </Card>
  );
}

function CenteredSpinner() {
  return (
    <div className="flex h-full items-center justify-center text-muted-foreground">
      <Spinner className="h-6 w-6" />
    </div>
  );
}

export function BurndownChart({ sprintId }: { sprintId: string }) {
  const { data, isLoading, isError, error, refetch } = useBurndown(sprintId);

  const points = (data ?? []).map((p) => ({
    label: safeFormat(p.date),
    Remaining: round(p.remainingPoints),
    Ideal: round(p.idealPoints),
  }));

  return (
    <ChartFrame title="Sprint burndown" icon={TrendingDown}>
      {isLoading ? (
        <CenteredSpinner />
      ) : isError ? (
        <ErrorPanel error={error} onRetry={() => refetch()} />
      ) : points.length === 0 ? (
        <EmptyState
          icon={TrendingDown}
          title="No burndown data"
          description="Burndown appears once the sprint is active and has committed points."
          className="h-full border-0 bg-transparent py-6"
        />
      ) : (
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={points} margin={{ top: 8, right: 8, bottom: 0, left: -16 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
            <XAxis dataKey="label" tick={axisStyle} tickLine={false} axisLine={{ stroke: gridColor }} />
            <YAxis tick={axisStyle} tickLine={false} axisLine={{ stroke: gridColor }} allowDecimals={false} />
            <Tooltip contentStyle={tooltipStyle} />
            <Legend wrapperStyle={{ fontSize: 12 }} />
            <Line
              type="monotone"
              dataKey="Ideal"
              stroke="rgb(var(--color-muted-foreground))"
              strokeDasharray="5 5"
              strokeWidth={1.5}
              dot={false}
            />
            <Line
              type="monotone"
              dataKey="Remaining"
              stroke="rgb(var(--color-primary))"
              strokeWidth={2}
              dot={{ r: 3 }}
              activeDot={{ r: 5 }}
            />
          </LineChart>
        </ResponsiveContainer>
      )}
    </ChartFrame>
  );
}

export function VelocityChart({ projectId }: { projectId: string }) {
  const { data, isLoading, isError, error, refetch } = useVelocity(projectId);

  const points = (data ?? []).map((p) => ({
    label: p.sprintName ?? 'Sprint',
    Committed: round(p.committedPoints),
    Completed: round(p.completedPoints),
  }));

  return (
    <ChartFrame title="Team velocity" icon={BarChart3}>
      {isLoading ? (
        <CenteredSpinner />
      ) : isError ? (
        <ErrorPanel error={error} onRetry={() => refetch()} />
      ) : points.length === 0 ? (
        <EmptyState
          icon={BarChart3}
          title="No velocity data"
          description="Velocity builds up as sprints are completed."
          className="h-full border-0 bg-transparent py-6"
        />
      ) : (
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={points} margin={{ top: 8, right: 8, bottom: 0, left: -16 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
            <XAxis dataKey="label" tick={axisStyle} tickLine={false} axisLine={{ stroke: gridColor }} />
            <YAxis tick={axisStyle} tickLine={false} axisLine={{ stroke: gridColor }} allowDecimals={false} />
            <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'rgb(var(--color-muted))' }} />
            <Legend wrapperStyle={{ fontSize: 12 }} />
            <Bar dataKey="Committed" fill="rgb(var(--color-muted-foreground))" radius={[4, 4, 0, 0]} />
            <Bar dataKey="Completed" fill="rgb(var(--color-primary))" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      )}
    </ChartFrame>
  );
}

function round(n: number): number {
  return Math.round(n * 10) / 10;
}

function safeFormat(date: string): string {
  try {
    return format(parseISO(date), 'MMM d');
  } catch {
    return date;
  }
}
