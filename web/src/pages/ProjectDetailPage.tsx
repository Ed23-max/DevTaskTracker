import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, GitBranch, ListTodo, ListTree, Plus, Table2 } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Badge, Button, EmptyState, Spinner } from '@/components/ui';
import { cn } from '@/lib/utils';
import { useAuth } from '@/features/auth/auth-context';
import { useProject } from '@/features/hierarchy/hooks';
import { ProcessesPanel } from '@/features/hierarchy/ProcessesPanel';
import { ModulesPanel } from '@/features/hierarchy/ModulesPanel';
import { ProjectMembersTab } from '@/features/hierarchy/ProjectMembersTab';
import {
  CONTAINER_STATUS_LABELS,
  CONTAINER_STATUS_VARIANTS,
} from '@/features/hierarchy/types';
import { useWorkItems } from '@/features/workitems/hooks';
import { WorkItemsTable } from '@/features/workitems/WorkItemsTable';
import { WorkItemsTree } from '@/features/workitems/WorkItemsTree';
import { WorkItemDrawer } from '@/features/workitems/WorkItemDrawer';
import { WorkItemCreateModal } from '@/features/workitems/WorkItemCreateModal';
import { ProjectActivityTab, ProjectFilesTab } from '@/features/workitems';

const TABS = ['Processes', 'Modules', 'Work Items', 'Members', 'Files', 'Activity'] as const;
type Tab = (typeof TABS)[number];

export function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { hasPermission } = useAuth();
  const canCreateWorkItem = hasPermission('DevTracker.Hierarchy.WorkItems.Create');

  const [tab, setTab] = useState<Tab>('Processes');
  const [wiView, setWiView] = useState<'tree' | 'list'>('tree');
  const [createWi, setCreateWi] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);

  const project = useProject(id);
  const workItems = useWorkItems({ projectId: id }, !!id && tab === 'Work Items');

  if (project.isLoading) {
    return (
      <div className="flex justify-center py-20">
        <Spinner className="h-6 w-6 text-primary" />
      </div>
    );
  }

  if (project.isError || !project.data) {
    return (
      <EmptyState
        icon={GitBranch}
        title="Project not found"
        description="This project may have been deleted or you lack access."
        action={
          <Link to="/projects">
            <Button variant="outline">
              <ArrowLeft className="h-4 w-4" /> Back to projects
            </Button>
          </Link>
        }
      />
    );
  }

  const p = project.data;

  return (
    <div>
      <Link
        to="/projects"
        className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> Projects
      </Link>

      <PageHeader
        title={p.title ?? 'Project'}
        description={p.description ?? undefined}
        actions={
          <div className="flex items-center gap-2">
            <span
              className="flex h-9 items-center rounded-md px-2.5 text-xs font-bold text-white"
              style={{ backgroundColor: p.color || '#0ea5e9' }}
            >
              {p.key}
            </span>
            <Badge variant={CONTAINER_STATUS_VARIANTS[p.status]}>
              {CONTAINER_STATUS_LABELS[p.status]}
            </Badge>
          </div>
        }
      />

      {/* Quick links to the project-scoped delivery tools */}
      <div className="mb-5 flex flex-wrap gap-2">
        {[
          ['Board', '/board'],
          ['Backlog', '/backlog'],
          ['Sprints', '/sprints'],
          ['Roadmap', '/roadmap'],
          ['Reports', '/reports'],
        ].map(([label, to]) => (
          <Link key={to} to={to}>
            <Button variant="outline" size="sm">
              {label}
            </Button>
          </Link>
        ))}
      </div>

      {/* Tabs */}
      <div className="mb-5 flex items-center justify-between border-b border-border">
        <div className="flex gap-1 overflow-x-auto">
          {TABS.map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={cn(
                '-mb-px whitespace-nowrap border-b-2 px-4 py-2.5 text-sm font-medium transition-colors',
                tab === t
                  ? 'border-primary text-primary'
                  : 'border-transparent text-muted-foreground hover:text-foreground',
              )}
            >
              {t}
            </button>
          ))}
        </div>
        <div className="pb-2">
          {tab === 'Work Items' && canCreateWorkItem && (
            <Button size="sm" onClick={() => setCreateWi(true)}>
              <Plus className="h-4 w-4" /> Work item
            </Button>
          )}
        </div>
      </div>

      {tab === 'Processes' && id && <ProcessesPanel projectId={id} />}
      {tab === 'Modules' && id && <ModulesPanel projectId={id} />}
      {tab === 'Members' && id && <ProjectMembersTab projectId={id} />}
      {tab === 'Files' && id && <ProjectFilesTab projectId={id} />}
      {tab === 'Activity' && id && <ProjectActivityTab projectId={id} />}

      {tab === 'Work Items' && id && (
        <div>
          {/* Grouped (Process → Module → Work Item) vs flat list */}
          <div className="mb-3 inline-flex rounded-md border border-border p-0.5">
            {(
              [
                ['tree', 'Grouped', ListTree],
                ['list', 'List', Table2],
              ] as const
            ).map(([key, label, Icon]) => (
              <button
                key={key}
                onClick={() => setWiView(key)}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded px-2.5 py-1 text-sm font-medium transition-colors',
                  wiView === key
                    ? 'bg-primary/10 text-primary'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                <Icon className="h-4 w-4" /> {label}
              </button>
            ))}
          </div>

          {wiView === 'tree' ? (
            <WorkItemsTree projectId={id} onRowClick={setActiveId} />
          ) : workItems.isLoading ? (
            <div className="flex justify-center py-16">
              <Spinner className="h-6 w-6 text-primary" />
            </div>
          ) : (workItems.data?.items ?? []).length === 0 ? (
            <EmptyState
              icon={ListTodo}
              title="No work items yet"
              description="Create the first task, bug, or feature for this project."
              action={
                canCreateWorkItem && (
                  <Button onClick={() => setCreateWi(true)}>
                    <Plus className="h-4 w-4" /> New work item
                  </Button>
                )
              }
            />
          ) : (
            <WorkItemsTable
              items={workItems.data?.items ?? []}
              onRowClick={setActiveId}
            />
          )}
        </div>
      )}

      {id && (
        <WorkItemCreateModal
          open={createWi}
          onClose={() => setCreateWi(false)}
          projectId={id}
        />
      )}
      <WorkItemDrawer
        workItemId={activeId}
        open={!!activeId}
        onClose={() => setActiveId(null)}
      />
    </div>
  );
}
