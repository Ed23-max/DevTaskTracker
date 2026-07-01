import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ListTodo, Plus, Search } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button, EmptyState, Input, Spinner } from '@/components/ui';
import { Select } from '@/features/hierarchy/form-controls';
import { useProjects } from '@/features/hierarchy/hooks';
import { useAuth } from '@/features/auth/auth-context';
import { useWorkItems } from '@/features/workitems/hooks';
import { WorkItemsTable } from '@/features/workitems/WorkItemsTable';
import { WorkItemDrawer } from '@/features/workitems/WorkItemDrawer';
import { WorkItemCreateModal } from '@/features/workitems/WorkItemCreateModal';
import {
  PRIORITY_LABELS,
  PRIORITY_OPTIONS,
  STATUS_LABELS,
  STATUS_OPTIONS,
  TYPE_LABELS,
  TYPE_OPTIONS,
} from '@/features/workitems/constants';
import {
  WorkItemPriority,
  WorkItemStatus,
  WorkItemType,
} from '@/features/workitems/types';

function numFilter<T extends number>(v: string): T | undefined {
  return v === '' ? undefined : (Number(v) as T);
}

export function WorkItemsPage() {
  const [projectId, setProjectId] = useState('');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [type, setType] = useState('');
  const [priority, setPriority] = useState('');
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeId, setActiveId] = useState<string | null>(
    () => searchParams.get('workItemId'),
  );
  const [createOpen, setCreateOpen] = useState(false);

  // Deep-link: open the drawer for ?workItemId=… (from activity feeds / notifications).
  useEffect(() => {
    const wid = searchParams.get('workItemId');
    if (wid) setActiveId(wid);
  }, [searchParams]);

  const closeDrawer = () => {
    setActiveId(null);
    if (searchParams.has('workItemId')) {
      searchParams.delete('workItemId');
      setSearchParams(searchParams, { replace: true });
    }
  };

  const { hasPermission } = useAuth();
  const canCreate = hasPermission('DevTracker.Hierarchy.WorkItems.Create');

  const projects = useProjects();
  const { data, isLoading, isError, refetch, isFetching } = useWorkItems({
    projectId: projectId || undefined,
    filter: search || undefined,
    status: numFilter<WorkItemStatus>(status),
    type: numFilter<WorkItemType>(type),
    priority: numFilter<WorkItemPriority>(priority),
  });

  const items = data?.items ?? [];

  return (
    <div>
      <PageHeader
        title="Work Items"
        description="Search and triage tasks, bugs, and features across your projects."
        actions={
          canCreate && (
            <Button onClick={() => setCreateOpen(true)}>
              <Plus className="h-4 w-4" /> New work item
            </Button>
          )
        }
      />

      <div className="mb-5 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
        <div className="col-span-2 lg:col-span-2">
          <Input
            leftIcon={<Search className="h-4 w-4" />}
            placeholder="Search work items…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Select value={projectId} onChange={(e) => setProjectId(e.target.value)}>
          <option value="">All projects</option>
          {(projects.data?.items ?? []).map((p) => (
            <option key={p.id} value={p.id}>
              {p.title}
            </option>
          ))}
        </Select>
        <Select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">Any status</option>
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>
              {STATUS_LABELS[s]}
            </option>
          ))}
        </Select>
        <Select value={type} onChange={(e) => setType(e.target.value)}>
          <option value="">Any type</option>
          {TYPE_OPTIONS.map((t) => (
            <option key={t} value={t}>
              {TYPE_LABELS[t]}
            </option>
          ))}
        </Select>
        <Select value={priority} onChange={(e) => setPriority(e.target.value)}>
          <option value="">Any priority</option>
          {PRIORITY_OPTIONS.map((p) => (
            <option key={p} value={p}>
              {PRIORITY_LABELS[p]}
            </option>
          ))}
        </Select>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20">
          <Spinner className="h-6 w-6 text-primary" />
        </div>
      ) : isError ? (
        <EmptyState
          icon={ListTodo}
          title="Couldn't load work items"
          description="Something went wrong reaching the server."
          action={
            <Button variant="outline" onClick={() => refetch()}>
              Retry
            </Button>
          }
        />
      ) : items.length === 0 ? (
        <EmptyState
          icon={ListTodo}
          title="No work items match"
          description="Try adjusting your filters or select a different project."
        />
      ) : (
        <div className={isFetching ? 'opacity-60 transition-opacity' : ''}>
          <WorkItemsTable items={items} onRowClick={setActiveId} />
        </div>
      )}

      <WorkItemCreateModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        projectId={projectId || undefined}
      />

      <WorkItemDrawer
        workItemId={activeId}
        open={!!activeId}
        onClose={closeDrawer}
      />
    </div>
  );
}
