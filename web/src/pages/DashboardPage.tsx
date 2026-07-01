import {
  ArrowUpRight,
  CheckCircle2,
  Clock,
  FolderKanban,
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
} from '@/components/ui';
import { useAuth } from '@/features/auth/auth-context';

interface Kpi {
  label: string;
  value: string;
  delta: string;
  icon: typeof FolderKanban;
  tone: 'primary' | 'success' | 'warning';
}

const kpis: Kpi[] = [
  {
    label: 'Active projects',
    value: '—',
    delta: 'Awaiting data',
    icon: FolderKanban,
    tone: 'primary',
  },
  {
    label: 'Open sprints',
    value: '—',
    delta: 'Awaiting data',
    icon: Timer,
    tone: 'warning',
  },
  {
    label: 'Completed tasks',
    value: '—',
    delta: 'Awaiting data',
    icon: CheckCircle2,
    tone: 'success',
  },
  {
    label: 'Cycle time',
    value: '—',
    delta: 'Awaiting data',
    icon: Clock,
    tone: 'primary',
  },
];

const toneClasses: Record<Kpi['tone'], string> = {
  primary: 'bg-primary/10 text-primary',
  success: 'bg-success/10 text-success',
  warning: 'bg-warning/10 text-warning',
};

export function DashboardPage() {
  const { user } = useAuth();
  const displayName = (user?.name || user?.userName || '').split(' ')[0];

  return (
    <div>
      <PageHeader
        title={displayName ? `Welcome back, ${displayName}` : 'Dashboard'}
        description="Your workspace at a glance. Live metrics activate as modules come online."
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi) => (
          <Card key={kpi.label}>
            <CardContent className="p-5">
              <div className="flex items-start justify-between">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-lg ${toneClasses[kpi.tone]}`}
                >
                  <kpi.icon className="h-5 w-5" />
                </div>
                <Badge variant="outline" className="gap-1">
                  <TrendingUp className="h-3 w-3" /> {kpi.delta}
                </Badge>
              </div>
              <p className="mt-4 text-2xl font-semibold text-foreground">
                {kpi.value}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">{kpi.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Recent activity</CardTitle>
            <button className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
              View all <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </CardHeader>
          <CardContent>
            <EmptyState
              icon={Clock}
              title="No activity yet"
              description="Task updates, comments, and sprint changes will appear here once your team gets moving."
              className="border-0 bg-transparent py-10"
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>My work</CardTitle>
          </CardHeader>
          <CardContent>
            <EmptyState
              icon={CheckCircle2}
              title="You're all caught up"
              description="Assigned items across your projects will show up here."
              className="border-0 bg-transparent py-10"
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
