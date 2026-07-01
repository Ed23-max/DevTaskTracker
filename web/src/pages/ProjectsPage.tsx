import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FolderKanban,
  MoreVertical,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import {
  Badge,
  Button,
  Card,
  CardContent,
  Dropdown,
  DropdownItem,
  DropdownSeparator,
  EmptyState,
  Input,
  Spinner,
} from '@/components/ui';
import { Select } from '@/features/hierarchy/form-controls';
import { useAuth } from '@/features/auth/auth-context';
import { ProjectModal } from '@/features/hierarchy/ProjectModal';
import {
  useDeleteProject,
  useProjects,
  useWorkspaces,
} from '@/features/hierarchy/hooks';
import {
  CONTAINER_STATUS_LABELS,
  CONTAINER_STATUS_OPTIONS,
  CONTAINER_STATUS_VARIANTS,
  ContainerStatus,
  type ProjectDto,
} from '@/features/hierarchy/types';

export function ProjectsPage() {
  const { hasPermission } = useAuth();
  const canCreate = hasPermission('DevTracker.Hierarchy.Projects.Create');
  const canEdit = hasPermission('DevTracker.Hierarchy.Projects.Update');
  const canDelete = hasPermission('DevTracker.Hierarchy.Projects.Delete');

  const [search, setSearch] = useState('');
  const [workspaceId, setWorkspaceId] = useState('');
  const [status, setStatus] = useState<'' | ContainerStatus>('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ProjectDto | null>(null);

  const workspaces = useWorkspaces();
  const { data, isLoading, isError, refetch } = useProjects({
    filter: search || undefined,
    workspaceId: workspaceId || undefined,
    status: status === '' ? undefined : status,
  });
  const del = useDeleteProject();

  const projects = data?.items ?? [];
  const wsMap = new Map((workspaces.data?.items ?? []).map((w) => [w.id, w]));

  function openCreate() {
    setEditing(null);
    setModalOpen(true);
  }
  function openEdit(p: ProjectDto) {
    setEditing(p);
    setModalOpen(true);
  }
  function handleDelete(p: ProjectDto) {
    if (window.confirm(`Delete project "${p.title}"? This cannot be undone.`)) {
      del.mutate(p.id);
    }
  }

  return (
    <div>
      <PageHeader
        title="Projects"
        description="Plan, track, and ship your development projects."
        actions={
          canCreate && (
            <Button onClick={openCreate}>
              <Plus className="h-4 w-4" /> New project
            </Button>
          )
        }
      />

      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="max-w-sm flex-1">
          <Input
            leftIcon={<Search className="h-4 w-4" />}
            placeholder="Search projects…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Select
          className="sm:w-52"
          value={workspaceId}
          onChange={(e) => setWorkspaceId(e.target.value)}
        >
          <option value="">All workspaces</option>
          {(workspaces.data?.items ?? []).map((w) => (
            <option key={w.id} value={w.id}>
              {w.title}
            </option>
          ))}
        </Select>
        <Select
          className="sm:w-44"
          value={status}
          onChange={(e) =>
            setStatus(e.target.value === '' ? '' : (Number(e.target.value) as ContainerStatus))
          }
        >
          <option value="">All statuses</option>
          {CONTAINER_STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>
              {CONTAINER_STATUS_LABELS[s]}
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
          icon={FolderKanban}
          title="Couldn't load projects"
          description="Something went wrong reaching the server."
          action={
            <Button variant="outline" onClick={() => refetch()}>
              Retry
            </Button>
          }
        />
      ) : projects.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title="No projects found"
          description="Adjust your filters or create a new project to get started."
          action={
            canCreate && (
              <Button onClick={openCreate}>
                <Plus className="h-4 w-4" /> New project
              </Button>
            )
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {projects.map((p) => (
            <Card key={p.id} className="group relative transition-shadow hover:shadow-md">
              <CardContent className="p-5">
                <div className="flex items-start justify-between">
                  <Link to={`/projects/${p.id}`} className="flex items-center gap-3">
                    <span
                      className="flex h-10 w-10 items-center justify-center rounded-lg text-xs font-bold text-white"
                      style={{ backgroundColor: p.color || '#0ea5e9' }}
                    >
                      {p.key ?? '?'}
                    </span>
                    <div>
                      <h3 className="font-semibold text-foreground group-hover:text-primary">
                        {p.title}
                      </h3>
                      <p className="text-xs text-muted-foreground">
                        {wsMap.get(p.workspaceId)?.title ?? 'Workspace'}
                      </p>
                    </div>
                  </Link>
                  {(canEdit || canDelete) && (
                    <Dropdown
                      trigger={({ toggle }) => (
                        <button
                          onClick={toggle}
                          className="rounded-md p-1.5 text-muted-foreground hover:bg-surface-hover hover:text-foreground"
                          aria-label="Project actions"
                        >
                          <MoreVertical className="h-4 w-4" />
                        </button>
                      )}
                    >
                      {({ close }) => (
                        <>
                          {canEdit && (
                            <DropdownItem
                              onClick={() => {
                                close();
                                openEdit(p);
                              }}
                            >
                              <Pencil className="h-4 w-4" /> Edit
                            </DropdownItem>
                          )}
                          {canDelete && (
                            <>
                              <DropdownSeparator />
                              <DropdownItem
                                className="text-danger"
                                onClick={() => {
                                  close();
                                  handleDelete(p);
                                }}
                              >
                                <Trash2 className="h-4 w-4" /> Delete
                              </DropdownItem>
                            </>
                          )}
                        </>
                      )}
                    </Dropdown>
                  )}
                </div>

                {p.description && (
                  <p className="mt-3 line-clamp-2 text-sm text-muted-foreground">
                    {p.description}
                  </p>
                )}

                <div className="mt-4 flex items-center justify-between">
                  <Badge variant={CONTAINER_STATUS_VARIANTS[p.status]}>
                    {CONTAINER_STATUS_LABELS[p.status]}
                  </Badge>
                  <Badge variant="outline">{p.key}</Badge>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <ProjectModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        project={editing}
        defaultWorkspaceId={workspaceId || undefined}
      />
    </div>
  );
}
