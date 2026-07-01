/**
 * Team-Lead cross-project view (Priority 12, view #3). All people × all projects
 * for users with DevTracker.Hierarchy.ViewAll, with filters (status, project,
 * ready-for-X) and a per-person performance roll-up: developed vs. verified
 * counts and throughput. The work-item list is server-scoped — ViewAll bypasses
 * membership filtering on the backend, so no AssigneeId boundary is passed here.
 */
import { useMemo, useState } from 'react';
import { BarChart3, Filter, ShieldAlert, Users, X } from 'lucide-react';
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
import { cn } from '@/lib/utils';
import { useAuth } from '@/features/auth';
import {
  TwoSidedProgress,
  isDeveloped,
  isVerified,
  useAllWorkItems,
  useDeliveryProjects,
  type DeliveryWorkItemDto,
} from '@/features/delivery';
import { useMemberLookup } from '@/features/engagement/useMemberLookup';
import { workItemStatusLabel } from '@/features/engagement/types';

const VIEW_ALL = 'DevTracker.Hierarchy.ViewAll';
const DONE_STATUS = 8;

/** "Ready-for-X" handoff gates — items waiting on the next role to act. */
const READY_FOR_OPTIONS: { value: string; label: string; statuses: number[] }[] = [
  { value: 'testing', label: 'Ready for Testing (waiting QA)', statuses: [3] },
  { value: 'qa', label: 'In QA (with QA)', statuses: [4] },
  { value: 'poreview', label: 'QA Certified / PO Review (waiting PO)', statuses: [5, 6] },
  { value: 'production', label: 'Ready for Production (waiting deploy)', statuses: [7] },
];

const STATUS_ORDER = [0, 1, 2, 3, 4, 5, 6, 7, 8];

interface Filters {
  projectId: string;
  status: number | '';
  readyFor: string;
}

const EMPTY_FILTERS: Filters = { projectId: '', status: '', readyFor: '' };

interface PersonRow {
  assigneeId: string | null;
  name: string;
  projectIds: Set<string>;
  total: number;
  developed: number;
  verified: number;
  throughput: number; // Done items shipped
  open: number;
}

export function TeamLeadPage() {
  const { hasPermission } = useAuth();
  const canViewAll = hasPermission(VIEW_ALL);

  if (!canViewAll) {
    return (
      <div>
        <PageHeader
          title="Team Lead"
          description="Cross-project people and delivery roll-up."
        />
        <Card>
          <CardContent className="p-0">
            <EmptyState
              icon={ShieldAlert}
              title="Not available for your role"
              description="The cross-project team-lead view requires the DevTracker.Hierarchy.ViewAll permission."
              className="border-0"
            />
          </CardContent>
        </Card>
      </div>
    );
  }

  return <TeamLeadContent />;
}

function TeamLeadContent() {
  const { nameFor } = useMemberLookup();
  const itemsQuery = useAllWorkItems(true);
  const projectsQuery = useDeliveryProjects();
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);

  const projects = projectsQuery.data ?? [];
  const projectName = useMemo(() => {
    const map = new Map<string, string>();
    for (const p of projects) {
      map.set(p.id, `${p.key ? `${p.key} · ` : ''}${p.title ?? 'Untitled'}`);
    }
    return map;
  }, [projects]);

  const allItems = itemsQuery.data ?? [];

  const readyForStatuses = useMemo(
    () => READY_FOR_OPTIONS.find((o) => o.value === filters.readyFor)?.statuses ?? null,
    [filters.readyFor],
  );

  const filtered = useMemo(
    () =>
      allItems.filter((it) => {
        if (filters.projectId && it.projectId !== filters.projectId) return false;
        if (filters.status !== '' && it.status !== filters.status) return false;
        if (readyForStatuses && !readyForStatuses.includes(it.status)) return false;
        return true;
      }),
    [allItems, filters.projectId, filters.status, readyForStatuses],
  );

  const people = useMemo(() => buildPeopleRows(filtered, nameFor), [filtered, nameFor]);

  const hasActiveFilters =
    filters.projectId !== '' || filters.status !== '' || filters.readyFor !== '';

  return (
    <div>
      <PageHeader
        title="Team Lead"
        description="Everyone's work across every project — filter and track developed vs. verified throughput per person."
      />

      {itemsQuery.isLoading ? (
        <CenterSpinner />
      ) : itemsQuery.isError ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
            <p className="text-sm text-danger">Could not load cross-project work.</p>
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
          {/* Filters */}
          <Card>
            <CardContent className="flex flex-col gap-3 p-4 lg:flex-row lg:flex-wrap lg:items-end">
              <Field label="Project">
                <select
                  value={filters.projectId}
                  onChange={(e) =>
                    setFilters((f) => ({ ...f, projectId: e.target.value }))
                  }
                  className={inputClass}
                >
                  <option value="">All projects</option>
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {projectName.get(p.id)}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Status">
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
                  <option value="">All statuses</option>
                  {STATUS_ORDER.map((s) => (
                    <option key={s} value={s}>
                      {workItemStatusLabel(s)}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Ready for">
                <select
                  value={filters.readyFor}
                  onChange={(e) =>
                    setFilters((f) => ({ ...f, readyFor: e.target.value }))
                  }
                  className={inputClass}
                >
                  <option value="">Any handoff</option>
                  {READY_FOR_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </Field>
              <div className="flex flex-1 items-center justify-end gap-2">
                <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                  <Filter className="h-3.5 w-3.5" />
                  {filtered.length} items · {people.length} people
                </span>
                {hasActiveFilters && (
                  <button
                    onClick={() => setFilters(EMPTY_FILTERS)}
                    className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
                  >
                    <X className="h-3.5 w-3.5" /> Clear
                  </button>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Per-person performance roll-up */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="inline-flex items-center gap-2">
                <Users className="h-5 w-5 text-muted-foreground" /> Performance by person
              </CardTitle>
              <Badge variant="outline">
                <BarChart3 className="mr-1 h-3.5 w-3.5" /> developed vs. verified
              </Badge>
            </CardHeader>
            <CardContent>
              {people.length === 0 ? (
                <EmptyState
                  icon={Users}
                  title="No work matches these filters"
                  description="Adjust the filters to see people and their throughput."
                  className="border-0 bg-transparent py-10"
                />
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-border text-xs uppercase tracking-wide text-muted-foreground">
                        <th className="py-2 pr-4 font-medium">Person</th>
                        <th className="py-2 pr-4 font-medium">Projects</th>
                        <th className="py-2 pr-4 font-medium">Assigned</th>
                        <th className="py-2 pr-4 font-medium">Open</th>
                        <th className="py-2 pr-4 font-medium">Throughput</th>
                        <th className="min-w-[16rem] py-2 font-medium">
                          Developed vs. Verified
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {people.map((row) => (
                        <tr
                          key={row.assigneeId ?? 'unassigned'}
                          className="border-b border-border/60 last:border-0 align-top"
                        >
                          <td className="py-3 pr-4 font-medium text-foreground">
                            {row.name}
                          </td>
                          <td className="py-3 pr-4 text-muted-foreground">
                            {row.projectIds.size}
                          </td>
                          <td className="py-3 pr-4 text-muted-foreground">
                            {row.total}
                          </td>
                          <td className="py-3 pr-4 text-muted-foreground">
                            {row.open}
                          </td>
                          <td className="py-3 pr-4">
                            <Badge variant={row.throughput > 0 ? 'success' : 'default'}>
                              {row.throughput} done
                            </Badge>
                          </td>
                          <td className="py-3">
                            <TwoSidedProgress
                              percentDeveloped={pct(row.developed, row.total)}
                              percentVerified={pct(row.verified, row.total)}
                              developedCount={row.developed}
                              verifiedCount={row.verified}
                              totalCount={row.total}
                              compact
                            />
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
      )}
    </div>
  );
}

function buildPeopleRows(
  items: DeliveryWorkItemDto[],
  nameFor: (id: string | null | undefined) => string,
): PersonRow[] {
  const map = new Map<string, PersonRow>();
  for (const it of items) {
    const key = it.assigneeId ?? '__unassigned__';
    let row = map.get(key);
    if (!row) {
      row = {
        assigneeId: it.assigneeId,
        name: it.assigneeId ? nameFor(it.assigneeId) : 'Unassigned',
        projectIds: new Set(),
        total: 0,
        developed: 0,
        verified: 0,
        throughput: 0,
        open: 0,
      };
      map.set(key, row);
    }
    row.total++;
    row.projectIds.add(it.projectId);
    if (isDeveloped(it)) row.developed++;
    if (isVerified(it)) row.verified++;
    if (it.status === DONE_STATUS) row.throughput++;
    else row.open++;
  }
  return [...map.values()].sort((a, b) => b.total - a.total);
}

function pct(part: number, whole: number): number {
  return whole > 0 ? (part / whole) * 100 : 0;
}

const inputClass =
  'h-9 w-full rounded-md border border-border bg-input px-2.5 text-sm text-foreground shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:border-primary';

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn('min-w-[12rem]')}>
      <label className="mb-1 block text-xs font-medium text-muted-foreground">
        {label}
      </label>
      {children}
    </div>
  );
}

function CenterSpinner() {
  return (
    <div className="flex items-center justify-center py-16 text-muted-foreground">
      <Spinner className="h-6 w-6" />
    </div>
  );
}
