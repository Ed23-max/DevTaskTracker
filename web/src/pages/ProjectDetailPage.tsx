import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Boxes,
  GitBranch,
  ListTodo,
  Plus,
  Workflow,
} from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import {
  Badge,
  Button,
  Card,
  CardContent,
  EmptyState,
  Spinner,
} from '@/components/ui';
import { cn } from '@/lib/utils';
import { useAuth } from '@/features/auth/auth-context';
import {
  useModules,
  useProcesses,
  useProject,
} from '@/features/hierarchy/hooks';
import { ProcessModuleModal } from '@/features/hierarchy/ProcessModuleModal';
import {
  CONTAINER_STATUS_LABELS,
  CONTAINER_STATUS_VARIANTS,
} from '@/features/hierarchy/types';
import { useWorkItems } from '@/features/workitems/hooks';
import { WorkItemsTable } from '@/features/workitems/WorkItemsTable';
import { WorkItemDrawer } from '@/features/workitems/WorkItemDrawer';
import { WorkItemCreateModal } from '@/features/workitems/WorkItemCreateModal';

const TABS = ['Processes', 'Modules', 'Work Items'] as const;
type Tab = (typeof TABS)[number];

export function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { hasPermission } = useAuth();
  const canCreateProcess = hasPermission('DevTracker.Hierarchy.Processes.Create');
  const canCreateModule = hasPermission('DevTracker.Hierarchy.Modules.Create');
  const canCreateWorkItem = hasPermission('DevTracker.Hierarchy.WorkItems.Create');

  const [tab, setTab] = useState<Tab>('Processes');
  const [pmModal, setPmModal] = useState<'process' | 'module' | null>(null);
  const [createWi, setCreateWi] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);

  const project = useProject(id);
  const processes = useProcesses(id);
  const modules = useModules(id);
  const workItems = useWorkItems({ projectId: id }, !!id);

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
  const processMap = new Map(
    (processes.data?.items ?? []).map((pr) => [pr.id, pr.title]),
  );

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

      {/* Tabs */}
      <div className="mb-5 flex items-center justify-between border-b border-border">
        <div className="flex gap-1">
          {TABS.map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={cn(
                '-mb-px border-b-2 px-4 py-2.5 text-sm font-medium transition-colors',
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
          {tab === 'Processes' && canCreateProcess && (
            <Button size="sm" onClick={() => setPmModal('process')}>
              <Plus className="h-4 w-4" /> Process
            </Button>
          )}
          {tab === 'Modules' && canCreateModule && (
            <Button size="sm" onClick={() => setPmModal('module')}>
              <Plus className="h-4 w-4" /> Module
            </Button>
          )}
          {tab === 'Work Items' && canCreateWorkItem && (
            <Button size="sm" onClick={() => setCreateWi(true)}>
              <Plus className="h-4 w-4" /> Work item
            </Button>
          )}
        </div>
      </div>

      {/* Processes */}
      {tab === 'Processes' &&
        (processes.isLoading ? (
          <TabSpinner />
        ) : (processes.data?.items ?? []).length === 0 ? (
          <EmptyState
            icon={Workflow}
            title="No processes yet"
            description="Processes represent workflow phases within this project."
            action={
              canCreateProcess && (
                <Button onClick={() => setPmModal('process')}>
                  <Plus className="h-4 w-4" /> New process
                </Button>
              )
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {(processes.data?.items ?? []).map((pr) => (
              <Card key={pr.id}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-foreground">{pr.title}</h3>
                    <Badge variant={CONTAINER_STATUS_VARIANTS[pr.status]}>
                      {CONTAINER_STATUS_LABELS[pr.status]}
                    </Badge>
                  </div>
                  {pr.description && (
                    <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">
                      {pr.description}
                    </p>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        ))}

      {/* Modules */}
      {tab === 'Modules' &&
        (modules.isLoading ? (
          <TabSpinner />
        ) : (modules.data?.items ?? []).length === 0 ? (
          <EmptyState
            icon={Boxes}
            title="No modules yet"
            description="Modules group related work items under a process."
            action={
              canCreateModule && (
                <Button onClick={() => setPmModal('module')}>
                  <Plus className="h-4 w-4" /> New module
                </Button>
              )
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {(modules.data?.items ?? []).map((m) => (
              <Card key={m.id}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-foreground">{m.title}</h3>
                    <Badge variant={CONTAINER_STATUS_VARIANTS[m.status]}>
                      {CONTAINER_STATUS_LABELS[m.status]}
                    </Badge>
                  </div>
                  <p className="mt-2 text-xs text-muted-foreground">
                    {processMap.get(m.processId) ?? 'Unassigned process'}
                  </p>
                  {m.description && (
                    <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                      {m.description}
                    </p>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        ))}

      {/* Work items */}
      {tab === 'Work Items' &&
        (workItems.isLoading ? (
          <TabSpinner />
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
        ))}

      {/* Modals + drawer */}
      {pmModal && id && (
        <ProcessModuleModal
          open={!!pmModal}
          onClose={() => setPmModal(null)}
          kind={pmModal}
          projectId={id}
        />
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

function TabSpinner() {
  return (
    <div className="flex justify-center py-16">
      <Spinner className="h-6 w-6 text-primary" />
    </div>
  );
}
