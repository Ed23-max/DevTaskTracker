import { useState } from 'react';
import { Flag, Rocket, Target, type LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { GoalsTab } from './GoalsTab';
import { MilestonesTab } from './MilestonesTab';
import { ReleasesTab } from './ReleasesTab';

interface PlanningViewProps {
  projectId: string;
}

type TabId = 'milestones' | 'releases' | 'goals';

const TABS: { id: TabId; label: string; icon: LucideIcon }[] = [
  { id: 'milestones', label: 'Milestones', icon: Flag },
  { id: 'releases', label: 'Releases', icon: Rocket },
  { id: 'goals', label: 'Goals', icon: Target },
];

export function PlanningView({ projectId }: PlanningViewProps) {
  const [tab, setTab] = useState<TabId>('milestones');

  return (
    <div className="space-y-6">
      <div
        role="tablist"
        aria-label="Planning views"
        className="flex flex-wrap gap-1 border-b border-border"
      >
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = t.id === tab;
          return (
            <button
              key={t.id}
              role="tab"
              aria-selected={active}
              onClick={() => setTab(t.id)}
              className={cn(
                '-mb-px flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-medium transition-colors',
                active
                  ? 'border-primary text-foreground'
                  : 'border-transparent text-muted-foreground hover:text-foreground',
              )}
            >
              <Icon className="h-4 w-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {tab === 'milestones' && <MilestonesTab projectId={projectId} />}
      {tab === 'releases' && <ReleasesTab projectId={projectId} />}
      {tab === 'goals' && <GoalsTab projectId={projectId} />}
    </div>
  );
}
