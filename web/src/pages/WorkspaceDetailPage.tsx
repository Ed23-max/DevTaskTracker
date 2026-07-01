import { useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  Activity as ActivityIcon,
  ArchiveRestore,
  ArrowLeft,
  Building2,
  FolderGit2,
  FolderKanban,
  MoreVertical,
  Pencil,
  Plus,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import {
  Avatar,
  Badge,
  Button,
  Card,
  CardContent,
  Dropdown,
  DropdownItem,
  DropdownSeparator,
  EmptyState,
  Spinner,
} from '@/components/ui';
import { cn } from '@/lib/utils';
import { UserPicker, toastError, toastSuccess } from '@/features/common';
import { useAuth } from '@/features/auth/auth-context';
import { CompaniesPanel } from '@/features/company/CompaniesPanel';
import { ProjectModal } from '@/features/hierarchy/ProjectModal';
import { WorkspaceModal } from '@/features/hierarchy/WorkspaceModal';
import { Field, Select } from '@/features/hierarchy/form-controls';
import { useUserMap } from '@/features/hierarchy/useUsers';
import {
  useActivityLog,
  useDeleteProject,
  useDeleteWorkspace,
  useGrantResourceRole,
  useProjects,
  useResourceMembers,
  useRevokeResourceRole,
  useSaveWorkspace,
  useWorkspace,
} from '@/features/hierarchy/hooks';
import {
  CONTAINER_STATUS_LABELS,
  CONTAINER_STATUS_VARIANTS,
  ContainerStatus,
  userDisplayName,
  type ProjectDto,
  type WorkspaceDto,
} from '@/features/hierarchy/types';

const RESOURCE_TYPE = 'Workspace';
const TABS = ['Companies', 'Projects', 'Members', 'Activity', 'Settings'] as const;
type Tab = (typeof TABS)[number];

export function WorkspaceDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const workspace = useWorkspace(id);

  const initialTab = (searchParams.get('tab') as Tab) || 'Companies';
  const tab: Tab = TABS.includes(initialTab) ? initialTab : 'Companies';
  const setTab = (t: Tab) => setSearchParams({ tab: t }, { replace: true });

  if (workspace.isLoading) {
    return (
      <div className="flex justify-center py-20">
        <Spinner className="h-6 w-6 text-primary" />
      </div>
    );
  }

  if (workspace.isError || !workspace.data || !id) {
    return (
      <EmptyState
        icon={FolderGit2}
        title="Workspace not found"
        description="This workspace may have been deleted or you lack access."
        action={
          <Link to="/workspaces">
            <Button variant="outline">
              <ArrowLeft className="h-4 w-4" /> Back to workspaces
            </Button>
          </Link>
        }
      />
    );
  }

  const ws = workspace.data;

  return (
    <div>
      <Link
        to="/workspaces"
        className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> Workspaces
      </Link>

      <PageHeader
        title={ws.title ?? 'Workspace'}
        description={ws.description ?? undefined}
        actions={
          <div className="flex items-center gap-2">
            <span
              className="flex h-9 items-center rounded-md px-2.5 text-xs font-semibold text-white"
              style={{ backgroundColor: ws.color || '#6366f1' }}
            >
              {ws.slug ? `/${ws.slug}` : (ws.title ?? '?').slice(0, 2).toUpperCase()}
            </span>
            <Badge variant={CONTAINER_STATUS_VARIANTS[ws.status]}>
              {CONTAINER_STATUS_LABELS[ws.status]}
            </Badge>
          </div>
        }
      />

      <div className="mb-5 flex gap-1 border-b border-border">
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

      {tab === 'Companies' && <CompaniesPanel workspaceId={id} />}
      {tab === 'Projects' && <ProjectsTab workspaceId={id} />}
      {tab === 'Members' && <MembersTab workspaceId={id} />}
      {tab === 'Activity' && <ActivityTab workspaceId={id} />}
      {tab === 'Settings' && <SettingsTab workspace={ws} />}
    </div>
  );
}

// --- Projects tab ------------------------------------------------------------

function ProjectsTab({ workspaceId }: { workspaceId: string }) {
  const { hasPermission } = useAuth();
  const canCreate = hasPermission('DevTracker.Hierarchy.Projects.Create');
  const canEdit = hasPermission('DevTracker.Hierarchy.Projects.Update');
  const canDelete = hasPermission('DevTracker.Hierarchy.Projects.Delete');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ProjectDto | null>(null);

  const { data, isLoading, isError, refetch } = useProjects({ workspaceId });
  const del = useDeleteProject();
  const projects = data?.items ?? [];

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
      del.mutate(p.id, {
        onSuccess: () => toastSuccess('Project deleted'),
        onError: () => toastError('Failed to delete project'),
      });
    }
  }

  return (
    <div>
      {canCreate && (
        <div className="mb-4 flex justify-end">
          <Button size="sm" onClick={openCreate}>
            <Plus className="h-4 w-4" /> Project
          </Button>
        </div>
      )}

      {isLoading ? (
        <div className="flex justify-center py-16">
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
          title="No projects yet"
          description="Create a project to start planning and tracking work in this workspace."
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
                      <p className="text-xs text-muted-foreground">{p.key}</p>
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
        defaultWorkspaceId={workspaceId}
      />
    </div>
  );
}

// --- Members tab -------------------------------------------------------------

const SCOPE_ROLES = ['Owner', 'Manager', 'Contributor', 'Reviewer', 'Viewer'];

function MembersTab({ workspaceId }: { workspaceId: string }) {
  const { hasPermission } = useAuth();
  const canView = hasPermission('DevTracker.Access.ViewResourceMembers');
  const canAssign = hasPermission('DevTracker.Access.AssignResourceRole');

  const [userId, setUserId] = useState<string | null>(null);
  const [scopeRole, setScopeRole] = useState(SCOPE_ROLES[2]);

  const members = useResourceMembers(canView ? workspaceId : undefined, RESOURCE_TYPE);
  const grant = useGrantResourceRole();
  const revoke = useRevokeResourceRole();
  const userMap = useUserMap();

  if (!canView) {
    return (
      <EmptyState
        icon={Users}
        title="Not permitted"
        description="You don't have permission to view this workspace's members."
      />
    );
  }

  function handleGrant() {
    if (!userId || !scopeRole.trim()) return;
    grant.mutate(
      { resourceType: RESOURCE_TYPE, resourceId: workspaceId, userId, scopeRole: scopeRole.trim() },
      {
        onSuccess: () => {
          toastSuccess('Member added');
          setUserId(null);
        },
        onError: () => toastError('Failed to add member'),
      },
    );
  }
  function handleRevoke(memberUserId: string, role: string) {
    revoke.mutate(
      { resourceType: RESOURCE_TYPE, resourceId: workspaceId, userId: memberUserId, scopeRole: role },
      {
        onSuccess: () => toastSuccess('Member removed'),
        onError: () => toastError('Failed to remove member'),
      },
    );
  }

  const rows = members.data ?? [];

  return (
    <div className="space-y-5">
      {canAssign && (
        <Card>
          <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-end">
            <Field label="User" className="flex-1">
              <UserPicker value={userId} onChange={setUserId} placeholder="Select a user…" />
            </Field>
            <Field label="Scope role" className="sm:w-48">
              <Select value={scopeRole} onChange={(e) => setScopeRole(e.target.value)}>
                {SCOPE_ROLES.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </Select>
            </Field>
            <Button onClick={handleGrant} isLoading={grant.isPending} disabled={!userId}>
              <UserPlus className="h-4 w-4" /> Add
            </Button>
          </CardContent>
        </Card>
      )}

      {members.isLoading ? (
        <div className="flex justify-center py-16">
          <Spinner className="h-6 w-6 text-primary" />
        </div>
      ) : members.isError ? (
        <EmptyState
          icon={Users}
          title="Couldn't load members"
          description="Something went wrong reaching the server."
          action={
            <Button variant="outline" onClick={() => members.refetch()}>
              Retry
            </Button>
          }
        />
      ) : rows.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No members assigned"
          description="Grant a user a scope role to give them access to this workspace."
        />
      ) : (
        <div className="space-y-2">
          {rows.map((member) => (
            <Card key={member.id}>
              <CardContent className="flex items-center gap-3 p-3">
                <Avatar size="sm" name={userDisplayName(userMap.get(member.userId))} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-foreground">
                    {userDisplayName(userMap.get(member.userId))}
                  </p>
                </div>
                <Badge variant="outline">{member.scopeRole ?? '—'}</Badge>
                {canAssign && (
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-danger"
                    onClick={() => handleRevoke(member.userId, member.scopeRole ?? '')}
                  >
                    <Trash2 className="h-4 w-4" /> Revoke
                  </Button>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

// --- Activity tab ------------------------------------------------------------

function ActivityTab({ workspaceId }: { workspaceId: string }) {
  const activity = useActivityLog(RESOURCE_TYPE, workspaceId);
  const userMap = useUserMap();
  const items = activity.data?.items ?? [];

  if (activity.isLoading) {
    return (
      <div className="flex justify-center py-16">
        <Spinner className="h-6 w-6 text-primary" />
      </div>
    );
  }
  if (activity.isError) {
    return (
      <EmptyState
        icon={ActivityIcon}
        title="Couldn't load activity"
        description="Something went wrong reaching the server."
        action={
          <Button variant="outline" onClick={() => activity.refetch()}>
            Retry
          </Button>
        }
      />
    );
  }
  if (items.length === 0) {
    return (
      <EmptyState
        icon={ActivityIcon}
        title="No activity yet"
        description="Actions taken on this workspace will show up here."
      />
    );
  }

  return (
    <div className="space-y-2">
      {items.map((entry) => (
        <Card key={entry.id}>
          <CardContent className="flex items-start gap-3 p-3">
            <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
              <ActivityIcon className="h-4 w-4" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm text-foreground">
                <span className="font-medium">
                  {entry.userId ? userDisplayName(userMap.get(entry.userId)) : 'System'}
                </span>{' '}
                {entry.action ?? 'updated the workspace'}
              </p>
              <p className="text-xs text-muted-foreground">
                {new Date(entry.timestamp).toLocaleString()}
              </p>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

// --- Settings tab ------------------------------------------------------------

function SettingsTab({ workspace }: { workspace: WorkspaceDto }) {
  const { hasPermission } = useAuth();
  const canEdit = hasPermission('DevTracker.Hierarchy.Workspaces.Update');
  const canArchive = hasPermission('DevTracker.Hierarchy.Workspaces.Archive');
  const canRestore = hasPermission('DevTracker.Hierarchy.Workspaces.Restore');
  const canDelete = hasPermission('DevTracker.Hierarchy.Workspaces.Delete');

  const [editOpen, setEditOpen] = useState(false);
  const save = useSaveWorkspace();
  const del = useDeleteWorkspace();
  const userMap = useUserMap();

  const archived = workspace.status === ContainerStatus.Archived;
  const ownerName = useMemo(
    () => (workspace.ownerId ? userDisplayName(userMap.get(workspace.ownerId)) : null),
    [workspace.ownerId, userMap],
  );

  function setStatus(status: ContainerStatus) {
    save.mutate(
      {
        id: workspace.id,
        dto: {
          title: workspace.title ?? '',
          slug: workspace.slug ?? '',
          description: workspace.description,
          color: workspace.color,
          ownerId: workspace.ownerId,
          status,
        },
      },
      {
        onSuccess: () =>
          toastSuccess(
            status === ContainerStatus.Archived ? 'Workspace archived' : 'Workspace restored',
          ),
        onError: () => toastError('Failed to update workspace'),
      },
    );
  }
  function handleDelete() {
    if (
      window.confirm(
        `Delete workspace "${workspace.title}"? This cannot be undone and removes its companies and projects.`,
      )
    ) {
      del.mutate(workspace.id, {
        onSuccess: () => toastSuccess('Workspace deleted'),
        onError: () => toastError('Failed to delete workspace'),
      });
    }
  }

  return (
    <div className="max-w-2xl space-y-5">
      <Card>
        <CardContent className="space-y-3 p-5">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-foreground">Details</h3>
            {canEdit && (
              <Button size="sm" variant="outline" onClick={() => setEditOpen(true)}>
                <Pencil className="h-4 w-4" /> Edit
              </Button>
            )}
          </div>
          <dl className="grid grid-cols-3 gap-y-2 text-sm">
            <dt className="text-muted-foreground">Title</dt>
            <dd className="col-span-2 text-foreground">{workspace.title}</dd>
            <dt className="text-muted-foreground">Slug</dt>
            <dd className="col-span-2 text-foreground">/{workspace.slug}</dd>
            <dt className="text-muted-foreground">Status</dt>
            <dd className="col-span-2">
              <Badge variant={CONTAINER_STATUS_VARIANTS[workspace.status]}>
                {CONTAINER_STATUS_LABELS[workspace.status]}
              </Badge>
            </dd>
            <dt className="text-muted-foreground">Owner</dt>
            <dd className="col-span-2 flex items-center gap-2 text-foreground">
              {ownerName ? (
                <>
                  <Avatar size="sm" name={ownerName} />
                  {ownerName}
                </>
              ) : (
                <span className="text-muted-foreground">Unassigned</span>
              )}
            </dd>
            {workspace.description && (
              <>
                <dt className="text-muted-foreground">Description</dt>
                <dd className="col-span-2 text-foreground">{workspace.description}</dd>
              </>
            )}
          </dl>
        </CardContent>
      </Card>

      {(canArchive || canRestore || canDelete) && (
        <Card className="border-danger/30">
          <CardContent className="space-y-3 p-5">
            <h3 className="font-semibold text-foreground">Danger zone</h3>
            <div className="flex flex-wrap gap-2">
              {!archived && canArchive && (
                <Button
                  variant="outline"
                  onClick={() => setStatus(ContainerStatus.Archived)}
                  isLoading={save.isPending}
                >
                  <Building2 className="h-4 w-4" /> Archive workspace
                </Button>
              )}
              {archived && canRestore && (
                <Button
                  variant="outline"
                  onClick={() => setStatus(ContainerStatus.Active)}
                  isLoading={save.isPending}
                >
                  <ArchiveRestore className="h-4 w-4" /> Restore workspace
                </Button>
              )}
              {canDelete && (
                <Button variant="danger" onClick={handleDelete} isLoading={del.isPending}>
                  <Trash2 className="h-4 w-4" /> Delete workspace
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      <WorkspaceModal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        workspace={workspace}
      />
    </div>
  );
}
